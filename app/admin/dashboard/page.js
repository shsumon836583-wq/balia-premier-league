async function updatePaymentStatus(id, payment_status) {
  setError("");
  setMessage("");

  try {
    const response = await fetch("/api/admin/players", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        id,
        payment_status
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Payment update failed");
    }

    setMessage("Payment status updated successfully!");
    await loadPlayers();

  } catch (err) {
    setError(err.message || "Payment update failed");
  }
}
