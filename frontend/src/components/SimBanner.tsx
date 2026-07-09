// aviso chico que recuerda que todo es simulado, se repite en varias pantallas
export function SimBanner({ text }: { text?: string }) {
  return (
    <div className="sim-banner">
      <span className="badge simulated">
        <span className="dot" /> simulado
      </span>
      {text || "los datos de esta pantalla son de prueba, no tienen validez fiscal."}
    </div>
  );
}
