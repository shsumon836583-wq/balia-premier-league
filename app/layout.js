export const metadata = {
  title: "Balia Premier League",
  description: "Official eFootball Tournament Website",
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body style={{ margin: 0, background: "#080808" }}>
        {children}
      </body>
    </html>
  );
}
