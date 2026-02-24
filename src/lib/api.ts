export async function generateTrip(data: any) {
  try {
    const response = await fetch("/api/generate-trip", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Erreur lors de la génération du voyage");
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("API error:", error);
    throw error;
  }
}