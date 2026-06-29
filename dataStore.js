const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

const createDefaultStore = () => ({
  nextUserId: 3,
  nextBookingId: 1,
  services: [
    {
      id: 1,
      name: 'Basic Exterior Wash',
      description: 'Quick exterior wash with foam and dry.',
      duration: 30,
      price: 199,
    },
    {
      id: 2,
      name: 'Full Interior Detail',
      description: 'Deep interior cleaning and vacuuming.',
      duration: 60,
      price: 499,
    },
    {
      id: 3,
      name: 'Premium Polish',
      description: 'Waxing, polishing, and shine enhancement.',
      duration: 90,
      price: 799,
    },
    {
      id: 4,
      name: 'Engine Bay Cleaning',
      description: 'Thorough engine cleaning and detailing.',
      duration: 75,
      price: 649,
    },
  ],
  users: [
    {
      id: 1,
      email: 'admin@carwash.com',
      password: bcrypt.hashSync('admin123', 10),
      first_name: 'Admin',
      last_name: 'User',
      phone: '9999999999',
      role: 'admin',
    },
    {
      id: 2,
      email: 'customer@carwash.com',
      password: bcrypt.hashSync('customer123', 10),
      first_name: 'Customer',
      last_name: 'User',
      phone: '8888888888',
      role: 'customer',
    },
  ],
  bookings: [],
  confirmations: [],
});

const ensureDbFile = () => {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(createDefaultStore(), null, 2));
  }
};

const readStore = () => {
  ensureDbFile();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
};

const writeStore = (store) => {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2));
};

const buildUserResponse = (user) => ({
  id: user.id,
  email: user.email,
  first_name: user.first_name,
  last_name: user.last_name,
  role: user.role,
  phone: user.phone,
});

const getServices = () => {
  const store = readStore();
  return store.services.map((service) => ({ ...service }));
};

const getServiceById = (id) => {
  const store = readStore();
  return store.services.find((service) => service.id === Number(id)) || null;
};

const findUserByEmail = (email) => {
  const store = readStore();
  return store.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
};

const createUser = ({ email, password, first_name, last_name, phone, role = 'customer' }) => {
  const store = readStore();

  if (store.users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('User already exists');
  }

  const newUser = {
    id: store.nextUserId++,
    email,
    password: bcrypt.hashSync(password, 10),
    first_name,
    last_name,
    phone,
    role,
  };

  store.users.push(newUser);
  writeStore(store);
  return buildUserResponse(newUser);
};

const enrichBooking = (booking, store) => {
  const service = store.services.find((item) => item.id === Number(booking.service_id)) || null;
  const user = store.users.find((entry) => entry.id === booking.user_id) || null;

  return {
    ...booking,
    service_name: service && service.name ? service.name : 'Unknown Service',
    price: service && service.price ? service.price : 0,
    first_name: user && user.first_name ? user.first_name : '',
    last_name: user && user.last_name ? user.last_name : '',
  };
};

const createBooking = ({ userId, serviceId, bookingDate, bookingTime, notes }) => {
  const store = readStore();
  const service = store.services.find((item) => item.id === Number(serviceId));
  if (!service) {
    throw new Error('Service not found');
  }

  const booking = {
    id: store.nextBookingId++,
    user_id: Number(userId),
    service_id: Number(serviceId),
    booking_date: bookingDate,
    booking_time: bookingTime,
    notes: notes || '',
    status: 'confirmed',
    created_at: new Date().toISOString(),
  };

  store.bookings.push(booking);

  const confirmationCode = `${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  store.confirmations.push({
    id: store.confirmations.length + 1,
    booking_id: booking.id,
    confirmation_code: confirmationCode,
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  });

  writeStore(store);
  return {
    booking: enrichBooking(booking, store),
    confirmationCode,
  };
};

const getUserBookings = (userId) => {
  const store = readStore();
  return store.bookings
    .filter((booking) => booking.user_id === Number(userId))
    .map((booking) => enrichBooking(booking, store))
    .sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date));
};

const getBookingById = (bookingId, userId) => {
  const store = readStore();
  const booking = store.bookings.find((entry) => entry.id === Number(bookingId) && entry.user_id === Number(userId));
  return booking ? enrichBooking(booking, store) : null;
};

const updateBooking = (bookingId, userId, updates) => {
  const store = readStore();
  const booking = store.bookings.find((entry) => entry.id === Number(bookingId) && entry.user_id === Number(userId));
  if (!booking) return null;

  Object.assign(booking, updates);
  writeStore(store);
  return enrichBooking(booking, store);
};

const cancelBooking = (bookingId, userId) => {
  const store = readStore();
  const booking = store.bookings.find((entry) => entry.id === Number(bookingId) && entry.user_id === Number(userId));
  if (!booking) return null;

  booking.status = 'cancelled';
  writeStore(store);
  return enrichBooking(booking, store);
};

const getAllBookings = () => {
  const store = readStore();
  return store.bookings
    .map((booking) => enrichBooking(booking, store))
    .sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date));
};

const getAdminStats = () => {
  const store = readStore();
  return {
    totalBookings: store.bookings.length,
    confirmedBookings: store.bookings.filter((booking) => booking.status === 'confirmed').length,
    totalUsers: store.users.filter((user) => user.role === 'customer').length,
    totalServices: store.services.length,
  };
};

const getRevenueReport = () => {
  const store = readStore();
  const confirmed = store.bookings.filter((booking) => booking.status === 'confirmed');
  const grouped = new Map();

  confirmed.forEach((booking) => {
    const service = store.services.find((item) => item.id === Number(booking.service_id));
    const date = booking.booking_date;
    if (!grouped.has(date)) {
      grouped.set(date, { date, total_bookings: 0, total_revenue: 0 });
    }
    const entry = grouped.get(date);
    entry.total_bookings += 1;
    entry.total_revenue += service && service.price ? service.price : 0;
  });

  return Array.from(grouped.values()).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 30);
};

const getPopularityReport = () => {
  const store = readStore();
  return store.services.map((service) => {
    const count = store.bookings.filter((booking) => booking.service_id === service.id).length;
    return {
      id: service.id,
      name: service.name,
      total_bookings: count,
      revenue: count * service.price,
    };
  }).sort((a, b) => b.total_bookings - a.total_bookings);
};

module.exports = {
  buildUserResponse,
  createUser,
  findUserByEmail,
  getServices,
  getServiceById,
  createBooking,
  getUserBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  getAllBookings,
  getAdminStats,
  getRevenueReport,
  getPopularityReport,
};
