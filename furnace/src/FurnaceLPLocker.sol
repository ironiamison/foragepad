// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC721Receiver} from "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

import {RobinhoodAddresses} from "./RobinhoodAddresses.sol";
import {INonfungiblePositionManager} from "./interfaces/Uniswap.sol";
import {IWETH} from "./interfaces/External.sol";
import {BondingCurve} from "./BondingCurve.sol";

/// @title FurnaceLPLocker — permanently holds graduated Uniswap V3 LP NFTs.
/// @notice The position can NEVER be withdrawn — there is no decreaseLiquidity or
/// transfer path, so liquidity is unruggable. But its accrued swap fees stay alive
/// and are permissionlessly collectible forever, split between the token's creator
/// and the protocol treasury per the curve's `postGradCreatorShareBps`.
contract FurnaceLPLocker is IERC721Receiver, ReentrancyGuard {
    using SafeERC20 for IERC20;

    address public immutable admin;

    struct Position {
        address launchToken;
        address curve;
    }

    mapping(uint256 => Position) public positions; // tokenId => meta
    mapping(address => uint256) public tokenPosition; // launchToken => tokenId
    mapping(address => bool) public hasPosition; // launchToken => locked?

    event Locked(uint256 indexed tokenId, address indexed launchToken, address indexed curve);
    event FeesCollected(
        address indexed launchToken,
        uint256 indexed tokenId,
        uint256 ethToCreator,
        uint256 ethToProtocol,
        uint256 tokenToCreator,
        uint256 tokenToProtocol
    );

    constructor(address admin_) {
        admin = admin_;
    }

    function onERC721Received(address, address, uint256 tokenId, bytes calldata data)
        external
        returns (bytes4)
    {
        require(msg.sender == RobinhoodAddresses.POSITION_MANAGER, "FurnaceLPLocker: not NPM");
        if (data.length >= 64) {
            (address launchToken, address curve) = abi.decode(data, (address, address));
            positions[tokenId] = Position({launchToken: launchToken, curve: curve});
            tokenPosition[launchToken] = tokenId;
            hasPosition[launchToken] = true;
            emit Locked(tokenId, launchToken, curve);
        }
        return IERC721Receiver.onERC721Received.selector;
    }

    /// @notice Collect a token's locked-LP fees by its token address (convenience).
    function collectForToken(address launchToken) external returns (uint256 amount0, uint256 amount1) {
        require(hasPosition[launchToken], "FurnaceLPLocker: no position");
        return _collect(tokenPosition[launchToken]);
    }

    /// @notice Anyone can trigger a collection; nobody can redirect it.
    function collect(uint256 tokenId) external returns (uint256 amount0, uint256 amount1) {
        return _collect(tokenId);
    }

    function _collect(uint256 tokenId) internal nonReentrant returns (uint256 amount0, uint256 amount1) {
        Position memory pos = positions[tokenId];
        require(pos.launchToken != address(0), "FurnaceLPLocker: unknown position");

        (amount0, amount1) = INonfungiblePositionManager(RobinhoodAddresses.POSITION_MANAGER).collect(
            INonfungiblePositionManager.CollectParams({
                tokenId: tokenId,
                recipient: address(this),
                amount0Max: type(uint128).max,
                amount1Max: type(uint128).max
            })
        );

        address weth = RobinhoodAddresses.WETH;
        address token = pos.launchToken;
        bool tokenIs0 = token < weth;

        uint256 wethAmt = tokenIs0 ? amount1 : amount0;
        uint256 tokenAmt = tokenIs0 ? amount0 : amount1;

        BondingCurve bc = BondingCurve(payable(pos.curve));
        // Post-grad LP fees pay the launching creator wallet directly (never stranded
        // in a splitter). The remainder goes to the protocol treasury.
        address creator = bc.creator();
        address protocol = bc.protocolTreasury();
        uint16 creatorShare = bc.postGradCreatorShareBps();

        uint256 ethToCreator;
        uint256 ethToProtocol;
        uint256 tokenToCreator;
        uint256 tokenToProtocol;

        if (wethAmt > 0) {
            IWETH(weth).withdraw(wethAmt);
            ethToCreator = (wethAmt * creatorShare) / 10_000;
            ethToProtocol = wethAmt - ethToCreator;
            if (ethToCreator > 0) {
                (bool ok,) = creator.call{value: ethToCreator}("");
                require(ok, "FurnaceLPLocker: eth creator");
            }
            if (ethToProtocol > 0) {
                (bool ok,) = protocol.call{value: ethToProtocol}("");
                require(ok, "FurnaceLPLocker: eth protocol");
            }
        }

        if (tokenAmt > 0) {
            tokenToCreator = (tokenAmt * creatorShare) / 10_000;
            tokenToProtocol = tokenAmt - tokenToCreator;
            if (tokenToCreator > 0) IERC20(token).safeTransfer(creator, tokenToCreator);
            if (tokenToProtocol > 0) IERC20(token).safeTransfer(protocol, tokenToProtocol);
        }

        emit FeesCollected(token, tokenId, ethToCreator, ethToProtocol, tokenToCreator, tokenToProtocol);
    }

    receive() external payable {}
}
