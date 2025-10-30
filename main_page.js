// ⚠️ QUAN TRỌNG: Thay YOUR_GOONG_API_KEY bằng API key thực của bạn
// Đăng ký miễn phí tại: https://account.goong.io
const GOONG_API_KEY = 'YOUR_GOONG_API_KEY';
const GOONG_MAPTILES_KEY = 'YOUR_GOONG_API_KEY';

// Tạo bản đồ tập trung vào Hà Nội với giới hạn vùng
var map = L.map('map', {
  center: [21.0278, 105.8342],
  zoom: 13,
  minZoom: 11,
  maxZoom: 18,
  // Giới hạn pan trong khu vực Hà Nội
  maxBounds: [
    [20.85, 105.6],  // Góc tây nam
    [21.25, 106.0]   // Góc đông bắc
  ]
});

// Sử dụng Goong Maps (bản đồ Việt Nam)
L.tileLayer('https://tiles.goong.io/assets/goong_map_web.json?api_key=' + GOONG_MAPTILES_KEY, {
  attribution: '© Goong Maps',
  maxZoom: 18
});

// Nếu không có Goong API key, fallback về OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Dữ liệu các nhà chờ có sẵn
const busStops = [
  { name: "Nhà chờ A - Cầu Giấy", lat: 21.036, lon: 105.8, status: "☀️ Pin mặt trời hoạt động tốt" },
  { name: "Nhà chờ B - Kim Mã", lat: 21.032, lon: 105.815, status: "💨 Có gió nhẹ - đang sạc" },
  { name: "Nhà chờ C - Hồ Hoàn Kiếm", lat: 21.028, lon: 105.852, status: "☀️ Năng lượng đầy đủ" }
];

// Lưu trữ các marker đã thêm
let userMarkers = [];

// Hiển thị các nhà chờ có sẵn
busStops.forEach(stop => {
  L.marker([stop.lat, stop.lon], {
    icon: L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    })
  })
    .addTo(map)
    .bindPopup(`<b>${stop.name}</b><br>${stop.status}`);
});

// Biến để theo dõi trạng thái giữ chuột
let holdTimeout = null;
let holdStartPos = null;
const HOLD_DURATION = 2000; // 2 giây

// Xử lý sự kiện mousedown/touchstart
function onMapHoldStart(e) {
  holdStartPos = e.latlng;

  // Bắt đầu đếm thời gian giữ
  holdTimeout = setTimeout(() => {
    showAddMarkerPopup(holdStartPos);
  }, HOLD_DURATION);
}

// Xử lý sự kiện mouseup/touchend/mousemove
function onMapHoldEnd(e) {
  if (holdTimeout) {
    clearTimeout(holdTimeout);
    holdTimeout = null;
  }
  holdStartPos = null;
}

// Kiểm tra nếu chuột di chuyển quá xa thì hủy
function onMapMove(e) {
  if (holdStartPos && e.latlng) {
    const distance = map.distance(holdStartPos, e.latlng);
    if (distance > 10) { // Nếu di chuyển quá 10 mét
      onMapHoldEnd(e);
    }
  }
}

// Đăng ký các sự kiện
map.on('mousedown', onMapHoldStart);
map.on('mouseup', onMapHoldEnd);
map.on('mousemove', onMapMove);
map.on('touchstart', onMapHoldStart);
map.on('touchend', onMapHoldEnd);
map.on('touchmove', onMapMove);

// Hiển thị form popup để thêm marker
function showAddMarkerPopup(latlng) {
  const formHTML = `
                <div class="popup-form">
                    <h3 style="margin-top:0; color:#2e7d32;">Thêm Nhà chờ mới</h3>
                    <input type="text" id="stopName" placeholder="Tên nhà chờ..." required />
                    <textarea id="stopStatus" placeholder="Trạng thái (VD: ☀️ Pin đầy, 💨 Có gió...)"></textarea>
                    <div>
                        <button onclick="addNewMarker()">✅ Thêm</button>
                        <button class="cancel" onclick="cancelAddMarker()">❌ Hủy</button>
                    </div>
                </div>
            `;

  // Tạo popup tạm thời
  const tempMarker = L.marker(latlng).addTo(map);
  tempMarker.bindPopup(formHTML, {
    closeButton: false,
    maxWidth: 300
  }).openPopup();

  // Lưu vị trí và marker tạm
  window.tempMarkerData = {
    marker: tempMarker,
    latlng: latlng
  };
}

// Thêm marker mới
window.addNewMarker = function () {
  const name = document.getElementById('stopName').value.trim();
  const status = document.getElementById('stopStatus').value.trim();

  if (!name) {
    alert('Vui lòng nhập tên nhà chờ!');
    return;
  }

  const { marker, latlng } = window.tempMarkerData;

  // Xóa marker tạm
  map.removeLayer(marker);

  // Tạo marker mới với icon xanh dương (người dùng tự thêm)
  const newMarker = L.marker(latlng, {
    icon: L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    })
  }).addTo(map);

  const popupContent = `
                <b>${name}</b><br>
                ${status || 'Không có thông tin trạng thái'}<br>
                <small style="color:#666;">📍 Lat: ${latlng.lat.toFixed(5)}, Lon: ${latlng.lng.toFixed(5)}</small><br>
                <button onclick="removeMarker(${userMarkers.length})" style="margin-top:8px; padding:5px 10px; background:#f44336; color:white; border:none; border-radius:3px; cursor:pointer;">
                    🗑️ Xóa điểm này
                </button>
            `;

  newMarker.bindPopup(popupContent);
  newMarker.openPopup();

  // Lưu marker
  userMarkers.push(newMarker);

  // Xóa dữ liệu tạm
  delete window.tempMarkerData;
};

// Hủy thêm marker
window.cancelAddMarker = function () {
  if (window.tempMarkerData) {
    map.removeLayer(window.tempMarkerData.marker);
    delete window.tempMarkerData;
  }
};

// Xóa marker
window.removeMarker = function (index) {
  if (userMarkers[index]) {
    map.removeLayer(userMarkers[index]);
    userMarkers[index] = null;
  }
};

// Hiển thị vị trí người dùng
map.locate({ setView: false, maxZoom: 15 });
map.on('locationfound', e => {
  L.marker(e.latlng, {
    icon: L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    })
  })
    .addTo(map)
    .bindPopup("📍 Bạn đang ở đây!").openPopup();
});

map.on('locationerror', e => {
  console.log('Không thể xác định vị trí:', e.message);
});