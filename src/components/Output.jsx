function Output({ output }) {
  return (
    <div
      style={{
        background: "#1e1e1e",
        color: "white",
        minHeight: "150px",
        padding: "15px",
        marginTop: "10px",
        borderTop: "1px solid #333",
        whiteSpace: "pre-wrap",
      }}
    >
      {output}
    </div>
  );
}

export default Output;