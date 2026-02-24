export async function generateTrip(data: any) {
  const response = await fetch("/api/trip/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Erreur lors de la génération du voyage");
  return response.json();
}