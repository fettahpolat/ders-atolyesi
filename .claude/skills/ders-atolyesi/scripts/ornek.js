// Duman denemesi: öğretmen, zümre başkanı, öğrenci, ziyaretçi; masaüstü ve telefon.
const K = '00000000-0000-4000-8000-0000000000', TEL = { width: 390, height: 844 };
module.exports = async ({ ac, git, m, tas, foto }) => {
  const bak = async (ad, p, y) => { await git(p, y, 2500); console.log(ad, '| taşma', await tas(p), '|', await m(p, 'main', 160)); await foto(p, ad); };
  await bak('ogretmen', await ac(0, K + '03'), 'sinif.html?sube=' + K + 'a1&sekme=kart');
  await bak('ogretmen-tel', await ac(0, K + '03', TEL), 'sinif.html');
  await bak('baskan', await ac(0, K + '08'), 'panel.html');
  await bak('ogrenci-tel', await ac(1, null, TEL), 'portfolyo.html');
  await bak('ziyaretci', await ac(0), 'index.html');
};
