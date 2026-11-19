const formatWhatsAppPhone = (input) => {
  if (input === undefined || input === null) return '';
  let phone = String(input).trim();
  phone = phone.replace(/[\s\-()]/g, '');

  if (phone.startsWith('+')) phone = phone.slice(1);
  if (phone.startsWith('00')) phone = phone.slice(2);

  if (/^03\d{9}$/.test(phone)) {
    return `92${phone.slice(1)}`;
  }
  if (/^3\d{9}$/.test(phone)) {
    return `92${phone}`;
  }
  if (/^92\d{10}$/.test(phone)) {
    return phone;
  }

  return phone.replace(/\D/g, '');
};

module.exports = { formatWhatsAppPhone };
