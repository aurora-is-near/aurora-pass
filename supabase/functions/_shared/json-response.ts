export const jsonResponse = (status: number, data: Object) => new Response(
  JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  }
);
