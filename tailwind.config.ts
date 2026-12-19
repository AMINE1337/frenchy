import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { cream:"#FBF3E4", paper:"#FFFDF7", ink:"#21312B", pine:"#1F5C4D", terra:"#C85A32", sand:"#EAD9BE", gold:"#D9A441" },
    fontFamily: { display:["Georgia","'Times New Roman'","serif"], sans:["system-ui","-apple-system","'Segoe UI'","Roboto","sans-serif"] },
    boxShadow: { card:"0 2px 0 rgba(33,49,43,.08), 0 12px 28px -18px rgba(33,49,43,.45)" },
  }},
  plugins: [],
} satisfies Config;
