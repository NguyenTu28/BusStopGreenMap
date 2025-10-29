// Tạo bản đồ Hà Nội
var map = L.map('map').setView([21.0278, 105.8342], 13);

// Lấy nền bản đồ miễn phí từ OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: 'Dữ liệu © OpenStreetMap'
}).addTo(map);

// Dữ liệu các nhà chờ
const busStops = [
  { name: "Nhà chờ A - Cầu Giấy", lat: 21.036, lon: 105.8, status: "☀️ Pin mặt trời hoạt động tốt" },
  { name: "Nhà chờ B - Kim Mã", lat: 21.032, lon: 105.815, status: "💨 Có gió nhẹ - đang sạc" }
];

// Hiển thị các điểm
busStops.forEach(stop => {
  L.marker([stop.lat, stop.lon])
    .addTo(map)
    .bindPopup(`<b>${stop.name}</b><br>${stop.status}`);
});

// Hiển thị vị trí người dùng
map.locate({ setView: true, maxZoom: 15 });
map.on('locationfound', e => {
  L.marker(e.latlng)
    .addTo(map)
    .bindPopup("📍 Bạn đang ở đây!").openPopup();
});
