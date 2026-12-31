module.exports = async (req, res) => {
  const r = await fetch('https://courtneytech.xyz/api/v2/accounts', {
    headers: {
      'X-API-Key': process.env.COURTNEY_API_KEY,
      'X-API-Secret': process.env.COURTNEY_API_SECRET,
    },
  });
  const data = await r.json();
  res.status(200).json(data);
};
