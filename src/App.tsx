const LAMBDA_URL = 'https://qd4utat3hn7kcgra7tku4w6m7y0cfivq.lambda-url.ap-southeast-2.on.aws/';

async function addFamily() {
  const id = newName.trim();
  if (!id || size < 1) return setMessage('Enter a name and number of people.');
  if (tables.some(t => t.guests.some(g => g.id.toLowerCase() === id.toLowerCase())))
    return setMessage('This name is already seated.');
  setMessage('Asking AWS Lambda...');
  try {
    const res = await fetch(LAMBDA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tables, family: guest(id, size, need === 'elder', need === 'wheelchair') }),
    });
    const data = await res.json();
    setTables(data.tables);
    setMessage(data.failed.length ? 'No suitable table. Please arrange manually.' : `${id} has been seated by AWS Lambda.`);
  } catch {
    setMessage('Could not reach AWS. Try again.');
  }
}