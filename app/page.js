
"use client";

export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      fontFamily: "Arial",
      padding: "20px"
    }}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #b89635",
        paddingBottom: "15px"
      }}>
        <h2 style={{color:"#d4af37"}}>🏆 BPL</h2>
        <span style={{color:"#d4af37"}}>☰ MENU</span>
      </header>

      <section style={{
        textAlign: "center",
        padding: "65px 5px"
      }}>
        <p style={{color:"#d4af37",letterSpacing:"4px"}}>
          WELCOME TO
        </p>

        <h1 style={{
          color:"#d4af37",
          fontSize:"36px",
          lineHeight:"1.2"
        }}>
          BALIA PREMIER LEAGUE
        </h1>

        <h2>eFOOTBALL TOURNAMENT</h2>

        <p style={{color:"#aaa",lineHeight:"1.8"}}>
          Play With Passion. Compete With Pride.
          Become A Champion.
        </p>

        <div style={{
          background:"#d4af37",
          color:"#080808",
          padding:"15px",
          borderRadius:"8px",
          fontWeight:"bold",
          marginTop:"25px"
        }}>
          PLAYER REGISTRATION
        </div>
      </section>

      <section style={{
        border:"1px solid #b89635",
        borderRadius:"12px",
        padding:"20px",
        marginBottom:"20px",
        textAlign:"center"
      }}>
        <h2 style={{color:"#d4af37"}}>🏆 TOURNAMENT</h2>
        <h3>SEASON 1 | SEASON 2</h3>
        <p>Fixtures • Results • Standings</p>
      </section>

      <section style={{
        display:"grid",
        gridTemplateColumns:"1fr 1fr",
        gap:"12px"
      }}>
        {["PLAYERS","FIXTURES","MATCH RESULTS","CHAMPIONS"].map(item => (
          <div key={item} style={{
            border:"1px solid #80651e",
            padding:"22px 8px",
            textAlign:"center",
            borderRadius:"10px",
            color:"#d4af37",
            fontWeight:"bold"
          }}>
            {item}
          </div>
        ))}
      </section>

      <footer style={{
        textAlign:"center",
        marginTop:"50px",
        padding:"20px",
        borderTop:"1px solid #80651e",
        color:"#888"
      }}>
        © 2026 BALIA PREMIER LEAGUE
        <p>Official eFootball Tournament</p>
      </footer>
    </main>
  );
}
