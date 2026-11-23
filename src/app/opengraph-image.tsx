import { ImageResponse } from "next/og";

export const alt =
  "Fachwortschatz — Base de Conhecimento Técnico Interconectada";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

const PIPELINE_STEPS = [
  { index: "01", label: "Problema", accent: false },
  { index: "02", label: "Conceito", accent: false },
  { index: "03", label: "Técnica", accent: false },
  { index: "04", label: "Implementação", accent: false },
  { index: "05", label: "Instrução para IA", accent: true },
] as const;

const DOMAIN_DOTS = [
  "#6BA4FF",
  "#38B97E",
  "#E2A83B",
  "#F07178",
  "#38BDF8",
  "#A3E635",
] as const;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#090A0D",
          color: "#F1F3F7",
          padding: "44px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#0F1116",
            border: "1px solid rgba(255, 255, 255, 0.11)",
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          {/* Top hairline header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "24px 36px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.065)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
              }}
            >
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "6px",
                  backgroundColor: "#151820",
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M4.25 2.75H2.5V13.25H4.25"
                    stroke="#747C8C"
                    strokeWidth="1.25"
                    strokeLinecap="square"
                  />
                  <path
                    d="M11.75 2.75H13.5V13.25H11.75"
                    stroke="#747C8C"
                    strokeWidth="1.25"
                    strokeLinecap="square"
                  />
                  <path
                    d="M10.25 4.25H8.65C7.85 4.25 7.45 4.68 7.45 5.45V12.25"
                    stroke="#F1F3F7"
                    strokeWidth="1.45"
                    strokeLinecap="square"
                  />
                  <path
                    d="M5.9 7.75H9.65"
                    stroke="#6BA4FF"
                    strokeWidth="1.45"
                    strokeLinecap="square"
                  />
                </svg>
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "monospace",
                  fontSize: "24px",
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                  color: "#F1F3F7",
                }}
              >
                fachwortschatz
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "7px 14px",
                borderRadius: "6px",
                backgroundColor: "#151820",
                border: "1px solid rgba(255, 255, 255, 0.09)",
                fontFamily: "monospace",
                fontSize: "13px",
                letterSpacing: "0.08em",
                color: "#9CA3B2",
              }}
            >
              OPEN SOURCE · KNOWLEDGE BASE
            </div>
          </div>

          {/* Center editorial body */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "36px 36px 28px 36px",
              gap: "24px",
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "9999px",
                  backgroundColor: "#6BA4FF",
                  display: "flex",
                }}
              />
              <div
                style={{
                  display: "flex",
                  fontFamily: "monospace",
                  fontSize: "14px",
                  fontWeight: 500,
                  letterSpacing: "0.1em",
                  color: "#6BA4FF",
                }}
              >
                BASE DE CONHECIMENTO TÉCNICO INTERCONECTADA
              </div>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "48px",
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 1.14,
                color: "#F1F3F7",
                maxWidth: "980px",
              }}
            >
              Vocabulário técnico de engenharia conectado em grafo e pronto para IA.
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "21px",
                lineHeight: 1.45,
                color: "#9CA3B2",
                maxWidth: "920px",
              }}
            >
              Computação gráfica, algoritmos, geometria, shaders, física e arquitetura de software em uma bancada de precisão.
            </div>

            {/* 5-step architectural chain */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginTop: "8px",
              }}
            >
              {PIPELINE_STEPS.map((step, idx) => (
                <div
                  key={step.index}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "11px 16px",
                      borderRadius: "6px",
                      backgroundColor: step.accent
                        ? "rgba(107, 164, 255, 0.11)"
                        : "#151820",
                      border: step.accent
                        ? "1px solid rgba(107, 164, 255, 0.34)"
                        : "1px solid rgba(255, 255, 255, 0.11)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        fontFamily: "monospace",
                        fontSize: "13px",
                        color: step.accent ? "#6BA4FF" : "#747C8C",
                      }}
                    >
                      {step.index}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        fontSize: "16px",
                        fontWeight: 500,
                        color: step.accent ? "#F1F3F7" : "#DCE1EA",
                      }}
                    >
                      {step.label}
                    </div>
                  </div>

                  {idx < PIPELINE_STEPS.length - 1 ? (
                    <div
                      style={{
                        display: "flex",
                        fontFamily: "monospace",
                        fontSize: "16px",
                        color: "#747C8C",
                      }}
                    >
                      →
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom hairline footer */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 36px",
              borderTop: "1px solid rgba(255, 255, 255, 0.065)",
              backgroundColor: "#090A0D",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                {DOMAIN_DOTS.map((color) => (
                  <div
                    key={color}
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "9999px",
                      backgroundColor: color,
                      display: "flex",
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "monospace",
                  fontSize: "13px",
                  color: "#9CA3B2",
                }}
              >
                14 Domínios · Knowledge Graph · Prompt Builder
              </div>
            </div>

            <div
              style={{
                display: "flex",
                fontFamily: "monospace",
                fontSize: "13px",
                color: "#747C8C",
              }}
            >
              MIT License · PT-BR / EN
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
