// api/mint.js — Vercel Serverless Function
// La private key NUNCA toca el frontend. Vive solo en variables de entorno de Vercel.

import { createWalletClient, createPublicClient, http, encodeFunctionData, parseAbi } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { abstract } from "viem/chains";

const SNOW_CONTRACT = "0x8cD704Fcfc9D0f7989006A879AB9342d91b032fd";
const SNOW_ABI = parseAbi([
  "function mintScore(address player, uint256 score, uint256 wave, uint256 combo) external",
]);

export default async function handler(req, res) {
  // Solo aceptar POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { playerAddress, score, wave, combo } = req.body;

  // Validaciones básicas
  if (!playerAddress || !score || score <= 0) {
    return res.status(400).json({ error: "Invalid params" });
  }

  // La private key viene de variables de entorno de Vercel (nunca hardcodeada)
  const minterKey = process.env.MINTER_PRIVATE_KEY;
  const rpcUrl    = process.env.ABSTRACT_RPC_URL || "https://abstract-mainnet.g.alchemy.com/v2/" + process.env.ALCHEMY_API_KEY;

  if (!minterKey) {
    return res.status(500).json({ error: "Minter not configured" });
  }

  try {
    const minterAccount = privateKeyToAccount(minterKey);
    const walletClient  = createWalletClient({
      account:   minterAccount,
      chain:     abstract,
      transport: http(rpcUrl),
    });

    const data = encodeFunctionData({
      abi:          SNOW_ABI,
      functionName: "mintScore",
      args: [
        playerAddress,
        BigInt(Math.floor(score)),
        BigInt(Math.floor(wave)),
        BigInt(Math.floor(combo)),
      ],
    });

    const tx = await walletClient.sendTransaction({
      to:   SNOW_CONTRACT,
      data,
    });

    console.log(`✅ Minted ${score} SNOW → ${playerAddress} | tx: ${tx}`);
    return res.status(200).json({ tx });

  } catch (err) {
    console.error("Mint error:", err.message);
    return res.status(500).json({ error: err.message });
  }
}
