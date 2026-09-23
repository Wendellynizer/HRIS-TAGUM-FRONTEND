const fs = require('fs');
const file = 'c:/WORK/hris-frontend/src/components/common/EditableAddressBlock.vue';
let content = fs.readFileSync(file, 'utf8');

const replacements = [
  ['<span class=\"field-label\">Region *</span>', '<span class=\"field-label\">Region <span class=\"text-negative\">*</span></span>'],
  ['<span class=\"field-label\">Province *</span>', '<span class=\"field-label\">Province <span class=\"text-negative\">*</span></span>'],
  ['<span class=\"field-label\">City / Municipality *</span>', '<span class=\"field-label\">City / Municipality <span class=\"text-negative\">*</span></span>'],
  ['<span class=\"field-label\">BARANGAY *</span>', '<span class=\"field-label\">Barangay <span class=\"text-negative\">*</span></span>'],
  ['<span class=\"field-label\">SUBDIVISION/VILLAGE</span>', '<span class=\"field-label\">Subdivision / Village</span>'],
  ['<span class=\"field-label\">STREET/PUROK</span>', '<span class=\"field-label\">Street / Purok</span>'],
  ['<span class=\"field-label\">HOUSE/BLOCK/LOT NO.</span>', '<span class=\"field-label\">House / Block / Lot No.</span>'],
  ['<span class=\"field-label\">ZIP CODE *</span>', '<span class=\"field-label\">Zip Code <span class=\"text-negative\">*</span></span>'],
  ['<span class=\"field-label\">REGION *</span>', '<span class=\"field-label\">Region <span class=\"text-negative\">*</span></span>'],
  ['<span class=\"field-label\">PROVINCE *</span>', '<span class=\"field-label\">Province <span class=\"text-negative\">*</span></span>'],
  ['<span class=\"field-label\">CITY/MUNICIPALITY *</span>', '<span class=\"field-label\">City / Municipality <span class=\"text-negative\">*</span></span>']
];

for (const [target, replacement] of replacements) {
  content = content.split(target).join(replacement);
}
fs.writeFileSync(file, content, 'utf8');
console.log('Success');
