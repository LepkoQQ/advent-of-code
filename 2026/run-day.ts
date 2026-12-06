const day = process.argv[2];
if (!day) {
  process.stderr.write("Invalid day!\n");
  process.exit(1);
}
const paddedDay = day.padStart(2, "0");

try {
  await import(`./day-${paddedDay}/index.ts`);
} catch (err: any) {
  if (err.code === "ERR_MODULE_NOT_FOUND") {
    process.stderr.write("Invalid day!\n");
  } else {
    console.error(err);
  }
  process.exit(1);
}
