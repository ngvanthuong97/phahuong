/* Pha Hương · nguyên liệu và phong cách
   fam: tuoi (tươi mát), hoa, ngot, go, am
   ic: kiểu biểu tượng minh hoạ (xem icons.js) */
window.NOTES = {
  top: [
    {id:'bergamot',name:'Cam bergamot',c:'#f2c14e',fam:'tuoi',ic:'citrus'},
    {id:'chanh',name:'Chanh vàng & bưởi',c:'#f5e05a',fam:'tuoi',ic:'citrus'},
    {id:'quyt',name:'Quýt ngọt',c:'#f59a3c',fam:'tuoi',ic:'citrus'},
    {id:'le',name:'Lê',c:'#cfe08a',fam:'ngot',ic:'pear'},
    {id:'lyden',name:'Lý chua đen',c:'#6b2d5c',fam:'ngot',ic:'berry'},
    {id:'dao',name:'Đào & mơ',c:'#f7a98b',fam:'ngot',ic:'peach'},
    {id:'tieuhong',name:'Tiêu hồng',c:'#e5677a',fam:'am',ic:'pepper'},
    {id:'bacha',name:'Bạc hà',c:'#8fdcb8',fam:'tuoi',ic:'leaf'},
    {id:'bien',name:'Hương biển',c:'#7cc6e0',fam:'tuoi',ic:'wave'},
  ],
  heart: [
    {id:'hong',name:'Hoa hồng',c:'#e8728f',fam:'hoa',ic:'rose'},
    {id:'nhai',name:'Hoa nhài',c:'#f6efc9',fam:'hoa',ic:'blossom'},
    {id:'hoacam',name:'Hoa cam (neroli)',c:'#fbe3b0',fam:'hoa',ic:'blossom'},
    {id:'maudon',name:'Mẫu đơn',c:'#f3a6c8',fam:'hoa',ic:'rose'},
    {id:'freesia',name:'Lan Nam Phi (freesia)',c:'#d9c7f0',fam:'hoa',ic:'blossom'},
    {id:'hue',name:'Hoa huệ',c:'#f4f1e4',fam:'hoa',ic:'blossom'},
    {id:'dienvi',name:'Diên vĩ (iris)',c:'#a99ad6',fam:'hoa',ic:'iris'},
    {id:'oaihuong',name:'Oải hương',c:'#9b86d1',fam:'tuoi',ic:'sprig'},
    {id:'xothom',name:'Thảo mộc (xô thơm)',c:'#9db88a',fam:'tuoi',ic:'leaf'},
    {id:'giavi',name:'Gia vị ấm (quế, đậu khấu)',c:'#b8683a',fam:'am',ic:'star'},
    {id:'nhuhuong',name:'Nhũ hương (khói trầm)',c:'#8a8c96',fam:'go',ic:'smoke'},
  ],
  base: [
    {id:'vani',name:'Vani & caramel',c:'#e9c891',fam:'ngot',ic:'pod'},
    {id:'tonka',name:'Đậu tonka',c:'#b98b5a',fam:'ngot',ic:'bean'},
    {id:'xahuong',name:'Xạ hương trắng',c:'#f1ece6',fam:'tuoi',ic:'cloud'},
    {id:'danhuong',name:'Gỗ đàn hương',c:'#c99a6b',fam:'go',ic:'log'},
    {id:'tuyettung',name:'Gỗ tuyết tùng',c:'#9a7650',fam:'go',ic:'log'},
    {id:'hoachuong',name:'Hoắc hương',c:'#6e5a3e',fam:'go',ic:'leaf'},
    {id:'hophach',name:'Hổ phách / ambroxan',c:'#d4893a',fam:'am',ic:'gem'},
    {id:'huongbai',name:'Cỏ hương bài & rêu sồi',c:'#5f7a4a',fam:'go',ic:'grass'},
    {id:'thuocla',name:'Thuốc lá & da thuộc',c:'#6b3f2a',fam:'am',ic:'leaf'},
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
