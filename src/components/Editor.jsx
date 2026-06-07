import MonacoEditor from "@monaco-editor/react";

function Editor({ language, code, setCode }) {
  return (
    <MonacoEditor
      height="80vh"
      language={language}
      theme="vs-dark"
      value={code}
      onChange={(value) => setCode(value)}
    />
  );
}

export default Editor;