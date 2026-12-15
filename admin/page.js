
"use client";

export default function AdminLogin() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "380px",
        padding: "30px",
        border: "1px solid #d4af37",
        borderRadius: "15px",
        textAlign: "center"
      }}>
        <h1 style={{color:"#d4af37"}}>
          BPL ADMIN
        </h1>

        <p>Admin Login Page</p>
        <p>Welcome to Balia Premier League</p>
      </div>
    </main>
  );
}
