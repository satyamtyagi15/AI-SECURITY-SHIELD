const Groq = require('groq-sdk');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

async function analyzeSecurity(contractAddress, contractCode) {
    let analysisInput;
    let analysisType;

    if (contractCode && contractCode.trim().length > 0) {
        analysisInput = `Solidity Code:\n${contractCode}`;
        analysisType = 'code';
    } else if (contractAddress) {
        analysisInput = `Contract Address: ${contractAddress}`;
        analysisType = 'address';
    } else {
        throw new Error('No contract address or code provided.');
    }

    const prompt = `
You are an expert smart contract security auditor.

${analysisType === 'code'
    ? `Analyze the following Solidity smart contract for security vulnerabilities.`
    : `Analyze the Ethereum contract at address: ${contractAddress}.
Since no source code is provided, give a realistic risk assessment based on:
- Known vulnerabilities of this specific contract if it is a well-known token/protocol.
- General risks associated with unverified or unaudited contracts.
- Typical attack vectors for contracts of this type (if the address suggests a standard like ERC20, ERC721, etc.).
Be specific and plausible.`}

${analysisInput}

Return a JSON object with exactly these fields:
- riskScore (integer 0-100, higher = more risky)
- riskLevel (string: "Low", "Medium", or "High")
- findings (array of strings, specific issues)
- recommendations (array of strings, actionable fixes)

Only output valid JSON. Do not include any extra text.
`;

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "You output only valid JSON." },
                { role: "user", content: prompt }
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.3,
            response_format: { type: "json_object" }
        });

        const aiResponse = chatCompletion.choices[0]?.message?.content || '{}';
        const parsedResult = JSON.parse(aiResponse);

        return {
            contractScanned: contractAddress || 'Provided Code',
            riskScore: parsedResult.riskScore ?? 50,
            riskLevel: parsedResult.riskLevel ?? 'Medium',
            findings: parsedResult.findings ?? ['Analysis could not generate specific findings.'],
            recommendations: parsedResult.recommendations ?? ['Please review the contract manually.'],
            timestamp: new Date().toISOString(),
            aiModel: "Groq - Llama 3.3 70B"
        };
    } catch (error) {
        console.error("Groq API error:", error);
        throw new Error(`AI analysis failed: ${error.message}`);
    }
}

module.exports = { analyzeSecurity };