/* Pha Hương · nguyên liệu và phong cách
   fam: tuoi (tươi mát), hoa, ngot, go, am
   LƯU Ý: link chia sẻ ghi nguyên liệu và phong cách theo THỨ TỰ trong file này.
   Chỉ thêm mục mới vào CUỐI mỗi danh sách, đừng đổi chỗ hay xoá, nếu không link đã gửi sẽ ra sai mùi. */
window.NOTES = {
  top: [
    {id:'bergamot',name:'Cam bergamot',c:'#f2c14e',fam:'tuoi'},
    {id:'chanh',name:'Chanh vàng & bưởi',c:'#f5e05a',fam:'tuoi'},
    {id:'quyt',name:'Quýt ngọt',c:'#f59a3c',fam:'tuoi'},
    {id:'le',name:'Lê',c:'#cfe08a',fam:'ngot'},
    {id:'lyden',name:'Lý chua đen',c:'#6b2d5c',fam:'ngot'},
    {id:'dao',name:'Đào & mơ',c:'#f7a98b',fam:'ngot'},
    {id:'tieuhong',name:'Tiêu hồng',c:'#e5677a',fam:'am'},
    {id:'bacha',name:'Bạc hà',c:'#8fdcb8',fam:'tuoi'},
    {id:'bien',name:'Hương biển',c:'#7cc6e0',fam:'tuoi'},
  ],
  heart: [
    {id:'hong',name:'Hoa hồng',c:'#e8728f',fam:'hoa'},
    {id:'nhai',name:'Hoa nhài',c:'#f6efc9',fam:'hoa'},
    {id:'hoacam',name:'Hoa cam (neroli)',c:'#fbe3b0',fam:'hoa'},
    {id:'maudon',name:'Mẫu đơn',c:'#f3a6c8',fam:'hoa'},
    {id:'freesia',name:'Lan Nam Phi (freesia)',c:'#d9c7f0',fam:'hoa'},
    {id:'hue',name:'Hoa huệ',c:'#f4f1e4',fam:'hoa'},
    {id:'dienvi',name:'Diên vĩ (iris)',c:'#a99ad6',fam:'hoa'},
    {id:'oaihuong',name:'Oải hương',c:'#9b86d1',fam:'tuoi'},
    {id:'xothom',name:'Thảo mộc (xô thơm)',c:'#9db88a',fam:'tuoi'},
    {id:'giavi',name:'Gia vị ấm (quế, đậu khấu)',c:'#b8683a',fam:'am'},
    {id:'nhuhuong',name:'Nhũ hương (khói trầm)',c:'#8a8c96',fam:'go'},
  ],
  base: [
    {id:'vani',name:'Vani & caramel',c:'#e9c891',fam:'ngot'},
    {id:'tonka',name:'Đậu tonka',c:'#b98b5a',fam:'ngot'},
    {id:'xahuong',name:'Xạ hương trắng',c:'#f1ece6',fam:'tuoi'},
    {id:'danhuong',name:'Gỗ đàn hương',c:'#c99a6b',fam:'go'},
    {id:'tuyettung',name:'Gỗ tuyết tùng',c:'#9a7650',fam:'go'},
    {id:'hoachuong',name:'Hoắc hương',c:'#6e5a3e',fam:'go'},
    {id:'hophach',name:'Hổ phách / ambroxan',c:'#d4893a',fam:'am'},
    {id:'huongbai',name:'Cỏ hương bài & rêu sồi',c:'#5f7a4a',fam:'go'},
    {id:'thuocla',name:'Thuốc lá & da thuộc',c:'#6b3f2a',fam:'am'},
  ]
};

window.STYLES = [
  {id:'ngotngao',name:'Ngọt ngào',d:'Vani, trái cây, hoa nhẹ',p:{top:['le','lyden'],heart:['maudon','hoacam'],base:['vani','tonka']}},
  {id:'tretrung',name:'Trẻ trung',d:'Tươi vui, năng động',p:{top:['quyt','dao'],heart:['freesia','maudon'],base:['xahuong']}},
  {id:'lichlam',name:'Lịch lãm',d:'Chỉn chu, công sở',p:{top:['bergamot','tieuhong'],heart:['oaihuong','dienvi'],base:['tuyettung','huongbai']}},
  {id:'quyenru',name:'Quyến rũ',d:'Hoa trắng, buổi tối',p:{top:['lyden'],heart:['hue','nhai','hong'],base:['vani','hoachuong']}},
  {id:'tuoimat',name:'Tươi mát',d:'Biển, cam chanh, mùa hè',p:{top:['chanh','bacha','bien'],heart:['xothom'],base:['xahuong','tuyettung']}},
  {id:'sachse',name:'Sạch sẽ, nhẹ nhàng',d:'Mùi xà phòng, chăn mới',p:{top:['le','bergamot'],heart:['dienvi','freesia'],base:['xahuong']}},
  {id:'amap',name:'Ấm áp',d:'Gia vị, vani, mùa lạnh',p:{top:['tieuhong'],heart:['giavi'],base:['vani','tonka','hophach']}},
  {id:'bian',name:'Bí ẩn',d:'Gỗ, khói, da thuộc',p:{top:['tieuhong'],heart:['nhuhuong','dienvi'],base:['danhuong','thuocla']}},
];

window.TIERS = {
  top:{name:'Hương đầu',short:'Đầu',time:'15 đến 30 phút đầu',from:0,to:8,
    desc:'Ấn tượng đầu tiên khi vừa xịt. Bay hơi nhanh, thường tươi sáng: cam chanh, trái cây, thảo mộc.'},
  heart:{name:'Hương giữa',short:'Giữa',time:'vài giờ',from:4,to:55,
    desc:'"Trái tim" của chai, hiện rõ sau khi hương đầu tan. Thường là các loài hoa, gia vị, thảo mộc.'},
  base:{name:'Hương cuối',short:'Cuối',time:'đọng lại lâu nhất',from:30,to:100,
    desc:'Phần lưu lại trên da và quần áo, từ vài giờ đến cả ngày. Thường là gỗ, vani, xạ hương, hổ phách.'}
};
