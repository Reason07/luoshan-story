const res = await fetch(new URL("./script.json", import.meta.url));
if (!res.ok) throw new Error(`Failed to load script.json (${res.status})`);
export default await res.json();
