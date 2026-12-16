
"use client";

export default function AdminDashboard() {
  const items = [
    "PLAYER APPROVAL",
    "REGISTERED PLAYERS",
    "FIXTURES MANAGEMENT",
    "MATCH RESULTS",
    "POINTS TABLE",
    "TOURNAMENT SETTINGS"
  ];

  return (
    <main style={{
      minHeight:"100vh",
      background:"#080808",
      color:"white",
      padding:"20px",
      fontFamily:"Arial"
    }}>
      <h1 style={{color:"#d4af37",textAlign:"center"}}>
        👑 BPL ADMIN PANEL
      </h1>

      <p style={{textAlign:"center",color:"#aaa"}}>
        BALIA PREMIER LEAGUE
      </p>

      <hr style={{borderColor:"#d4af37"}}/>

      <h2 style={{color:"#d4af37"}}>
        ADMIN DASHBOARD
      </h2>

      <section style={{
        display:"grid",
        gridTemplateColumns:"1fr 1fr",
        gap:"12px"
      }}>
        {items.map(item => (
          <div key={item} style={{
            padding:"25px 10px",
            border:"1px solid #d4af37",
            borderRadius:"10px",
            textAlign:"center",
            color:"#d4af37",
            fontWeight:"bold"
          }}>
            {item}
          </div>
        ))}
      </section>

      <p style={{
        textAlign:"center",
        color:"#888",
        marginTop:"40px"
      }}>
        © 2026 BALIA PREMIER LEAGUE
      </p>
    </main>
  );
}

