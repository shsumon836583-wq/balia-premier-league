"use client";

export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#080808",
      color: "white",
      padding: "25px 18px",
      fontFamily: "Arial"
    }}>
      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #80651e",
        paddingBottom: "20px"
      }}>
        <h2 style={{color:"#d4af37"}}>
          BPL 🏆
        </h2>
        <span>☰ MENU</span>
      </header>

      <section style={{
        textAlign:"center",
        padding:"65px 5px"
      }}>
        <p style={{color:"#d4af37"}}>
          WELCOME TO
        </p>

        <h1 style={{
          fontSize:"38px",
          color:"#d4af37"
        }}>
          BALIA PREMIER LEAGUE
        </h1>

        <h2>eFOOTBALL TOURNAMENT</h2>

        <p style={{color:"#bbbbbb",lineHeight:"1.7"}}>
          Play with passion. Compete with pride.
          Become a Champion.
        </p>

        <button style={{
          background:"#d4af37",
          color:"#080808",
          padding:"15px 28px",
          border:"none",
          borderRadius:"6px",
          fontWeight:"bold"
        }}>
          REGISTER NOW
        </button>
      </section>

      <section style={{
        border:"1px solid #80651e",
        borderRadius:"12px",
        padding:"22px",
        textAlign:"center"
      }}>
        <h2 style={{color:"#d4af37"}}>
          🏆 TOURNAMENT
        </h2>
        <p>Season 1 | Season 2</p>
        <p>Fixtures • Results • Standings</p>
      </section>

      <footer style={{
        textAlign:"center",
        marginTop:"55px",
        color:"#888"
      }}>
        © Balia Premier League
      </footer>
    </main>
  );
}
