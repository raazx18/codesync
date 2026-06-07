const API_URL =
  "https://ce.judge0.com/submissions";

export async function runCode(
  sourceCode,
  languageId
) {
  const response = await fetch(
    `${API_URL}?base64_encoded=false&wait=true`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source_code: sourceCode,
        language_id: languageId,
      }),
    }
  );

  return response.json();
}