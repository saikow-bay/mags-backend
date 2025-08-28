const { MercadoPagoConfig, Preference } = require('mercadopago');
require('dotenv').config();

if (!process.env.ACCESS_TOKEN) {
  throw new Error('Falta ACCESS_TOKEN en variables de entorno');
}

const client = new MercadoPagoConfig({
  accessToken: process.env.ACCESS_TOKEN
});

const preference = new Preference(client);

// items: [{ title, quantity?, unit_price, currency_id? }]
const createPreference = async (items) => {
  const parsedItems = items.map(it => ({
    title: it.title,
    quantity: Number(it.quantity) || 1,
    unit_price: Number(it.unit_price),
    currency_id: it.currency_id || 'MXN'
  }));

  const body = {
    items: parsedItems,
    back_urls: {
      success: process.env.MP_SUCCESS_URL,
      failure: process.env.MP_FAILURE_URL,
      pending: process.env.MP_PENDING_URL
    },
    auto_return: 'approved',
    binary_mode: true,
    statement_descriptor: 'MAX'
  };

  const response = await preference.create({ body });
  return response.init_point;
};

module.exports = { createPreference };
