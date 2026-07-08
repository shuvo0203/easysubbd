async function run() {
  const res = new Response("{}", { status: 200 });
  await res.json();
  try {
    await res.json();
  } catch (e) {
    console.error(e.message);
  }
}
run();
