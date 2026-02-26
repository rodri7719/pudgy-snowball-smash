import React, { useEffect, useRef } from "react";
import {
  AbstractWalletProvider,
  useLoginWithAbstract,
  useAbstractClient,
} from "@abstract-foundation/agw-react";
import { abstract } from "viem/chains";
import { parseEther } from "viem";

// ─── Config ───────────────────────────────────────────────────────────────────
const DEV_WALLET   = "0x764FeD7B6629067a603Cd376B0ba49Cd7dFfE2f5";
const FEE_PER_GAME = parseEther("0.000003");

function encodeGameFee(score, wave) {
  const text = `PudgySnowballSmash|Score:${score}|Wave:${wave}`;
  return "0x" + Array.from(new TextEncoder().encode(text))
    .map(b => b.toString(16).padStart(2, "0")).join("");
}

// ─── Mint via Vercel serverless API (private key stays server-side) ───────────
async function mintSnow(playerAddress, score, wave, combo) {
  if (!score || score <= 0) return;
  try {
    const res = await fetch("/api/mint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerAddress, score, wave, combo }),
    });
    const data = await res.json();
    if (data.tx) {
      console.log(`🪙 ${score} SNOW → ${playerAddress} | ${data.tx}`);
    } else {
      console.error("Mint error:", data.error);
    }
  } catch (err) {
    console.error("Mint fetch error:", err.message);
  }
}

// ─── Componente ───────────────────────────────────────────────────────────────
function GameFrame() {
  const { login }           = useLoginWithAbstract();
  const { data: agwClient } = useAbstractClient();
  const iframeRef           = useRef(null);
  const clientRef           = useRef(null);

  useEffect(() => {
    if (agwClient?.account?.address) {
      clientRef.current = agwClient;
      console.log("✅ AGW listo:", agwClient.account.address);
    }
  }, [agwClient]);

  useEffect(() => {
    async function handleMessage(e) {
      if (!e.data?.type) return;
      const iframe = iframeRef.current;

      switch (e.data.type) {

        case "AGW_CONNECT": {
          try { await login(); } catch (err) { console.error(err); }
          break;
        }

        case "AGW_PLAY": {
          try {
            if (!clientRef.current) { await login(); return; }
            const c       = clientRef.current;
            const address = c.account?.address;
            iframe?.contentWindow?.postMessage({ type: "AGW_SET_PLAYER", address }, "*");
            const tx = await c.sendTransaction({
              account: address,
              chain:   abstract,
              to:      DEV_WALLET,
              value:   FEE_PER_GAME,
              data:    encodeGameFee(0, 1),
            });
            console.log(`✅ Fee tx | ${tx}`);
            iframe?.contentWindow?.postMessage({ type: "AGW_START_GAME" }, "*");
          } catch (err) {
            console.error("Error PLAY:", err.message);
          }
          break;
        }

        case "AGW_GAME_OVER": {
          const { score, wave, combo } = e.data;
          const playerAddress = clientRef.current?.account?.address;
          console.log(`🎮 Game Over | Score:${score} Wave:${wave} Combo:${combo}`);

          if (playerAddress && score > 0) {
            await mintSnow(playerAddress, score, wave, combo);
          }

          // En modo auto: esperar respuesta del iframe sobre el modo,
          // luego pedir NUEVA transacción manual antes de reiniciar
          setTimeout(async () => {
            iframe?.contentWindow?.postMessage({ type: "AGW_CHECK_MODE" }, "*");
            const handler = async (ev) => {
              if (ev.data?.type !== "AGW_MODE_RESPONSE") return;
              window.removeEventListener("message", handler);
              if (ev.data.mode === "auto") {
                // Pedir la TX de la próxima partida — el usuario debe aprobarla
                const c = clientRef.current;
                if (c) {
                  try {
                    const tx = await c.sendTransaction({
                      account: c.account.address,
                      chain:   abstract,
                      to:      DEV_WALLET,
                      value:   FEE_PER_GAME,
                      data:    encodeGameFee(0, 1),
                    });
                    console.log(`✅ Auto-replay fee | ${tx}`);
                    // Solo arranca el juego DESPUÉS de que la TX fue aprobada
                    iframe?.contentWindow?.postMessage({ type: "AGW_START_GAME" }, "*");
                  } catch (err) {
                    console.error("Auto-replay TX cancelada:", err.message);
                    // Si el usuario rechaza, no arranca la siguiente partida
                  }
                }
              }
            };
            window.addEventListener("message", handler);
            setTimeout(() => window.removeEventListener("message", handler), 30000);
          }, 1500);
          break;
        }
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [login]);

  useEffect(() => {
    if (!agwClient?.account?.address) return;
    iframeRef.current?.contentWindow?.postMessage({
      type: "AGW_SET_PLAYER",
      address: agwClient.account.address,
    }, "*");
  }, [agwClient]);

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <iframe
        ref={iframeRef}
        src="/game7.html"
        title="Pudgy Snowball Smash"
        style={{ width: "100%", height: "100%", border: "none" }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AbstractWalletProvider chain={abstract}>
      <GameFrame />
    </AbstractWalletProvider>
  );
}
