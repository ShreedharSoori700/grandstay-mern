import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams
} from "react-router-dom";
import { api, clearSession, getStoredUser, saveSession } from "./api.js";

const AuthContext = createContext(null);
const fallbackImage =
  "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80";
const roomImages = {
  Standard: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
  Deluxe: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=85",
  Executive: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=85",
  Suite: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85"
};
const money = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    Number(amount || 0)
  );
const dateLabel = (date) => new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const today = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

function useAuth() {
  return useContext(AuthContext);
}

function App() {
  const [user, setUser] = useState(getStoredUser);
  const auth = useMemo(
    () => ({
      user,
      login: (session) => {
        saveSession(session);
        setUser(session.user);
      },
      logout: () => {
        clearSession();
        setUser(null);
      }
    }),
    [user]
  );

  return (
    <AuthContext.Provider value={auth}>
      <div className="app-shell">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/admin/login" element={<AuthPage mode="admin" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/book/:roomId" element={<RequireUser><BookingPage /></RequireUser>} />
          <Route path="/bookings" element={<RequireUser><Bookings /></RequireUser>} />
          <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
      </div>
    </AuthContext.Provider>
  );
}

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="site-header">
      <nav className="nav container" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="GrandStay home"><span className="brand-mark">G</span> GrandStay</Link>
        <div className="nav-links">
          <Link to="/rooms">Explore stays</Link>
          {user && <Link to="/bookings">My bookings</Link>}
          {user?.role === "admin" && <Link to="/admin">Dashboard</Link>}
          {user ? (
            <button className="nav-user" onClick={() => { logout(); navigate("/"); }}>Sign out</button>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/admin/login">Admin</Link>
              <Link className="nav-cta" to="/register">Create account</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-shade" />
        <div className="container hero-content">
          <p className="eyebrow">A BETTER WAY TO GET AWAY</p>
          <h1>Make room for<br />a little more <em>wonder.</em></h1>
          <p className="hero-copy">Thoughtful stays, warm hospitality, and the space to feel right at home.</p>
          <Link className="button button-gold" to="/rooms">Find your stay <span aria-hidden="true">→</span></Link>
          <div className="hero-note"><span className="hero-dot" /> Curated rooms. Effortless booking.</div>
        </div>
        <div className="hero-index">01 <span /> GRANDSTAY COLLECTION</div>
      </section>

      <section className="intro-section container">
        <div className="intro-heading">
          <p className="eyebrow eyebrow-dark">STAY A LITTLE DIFFERENT</p>
          <h2>Considered comfort,<br />from check-in to check-out.</h2>
        </div>
        <div className="intro-copy">
          <p>Find a room that fits your plans. Browse the collection, reserve the dates that work for you, and keep every detail in one simple place.</p>
          <Link className="text-link" to="/rooms">Explore all rooms <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="benefits container" aria-label="Booking benefits">
        <Benefit number="01" title="Rooms for every kind of trip" description="From a restful Standard room to a little extra space in a Suite." />
        <Benefit number="02" title="Simple, clear booking" description="See your stay total upfront and reserve in a few easy steps." />
        <Benefit number="03" title="Your plans, all together" description="Review or cancel your upcoming stays from your account." />
      </section>
      <Callout />
    </main>
  );
}

function Benefit({ number, title, description }) {
  return <article className="benefit"><span className="benefit-number">{number}</span><h3>{title}</h3><p>{description}</p></article>;
}

function Callout() {
  return (
    <section className="callout">
      <div className="container callout-inner">
        <div><p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p><h2>Find the stay<br />that feels like yours.</h2></div>
        <Link className="button button-light" to="/rooms">Browse rooms <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}

function PageIntro({ eyebrow, title, description }) {
  return <div className="page-intro"><p className="eyebrow eyebrow-dark">{eyebrow}</p><h1>{title}</h1>{description && <p className="page-description">{description}</p>}</div>;
}

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All stays");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/rooms")
      .then(setRooms)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const visibleRooms = rooms.filter((room) => {
    const matchesType = type === "All stays" || room.roomType === type;
    const matchesQuery = `${room.roomType} ${room.roomNumber} ${room.description || ""}`.toLowerCase().includes(query.toLowerCase());
    return room.status === "Available" && matchesType && matchesQuery;
  });

  return (
    <main className="container page-container">
      <PageIntro eyebrow="THE GRANDSTAY COLLECTION" title="Find your kind of stay." description="A restful room for a quick escape, or a little more space to settle in." />
      <div className="room-toolbar">
        <label className="search-field"><span aria-hidden="true">⌕</span><input aria-label="Search rooms" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search rooms" /></label>
        <div className="filter-pills" aria-label="Filter by room type">
          {["All stays", "Standard", "Deluxe", "Executive", "Suite"].map((item) => <button key={item} className={type === item ? "filter-pill active" : "filter-pill"} onClick={() => setType(item)}>{item}</button>)}
        </div>
      </div>
      {loading ? <Loading text="Finding your stay…" /> : error ? <ErrorPanel message={error} /> : visibleRooms.length ? (
        <div className="room-grid">
          {visibleRooms.map((room, index) => <RoomCard key={room._id} room={room} index={index} />)}
        </div>
      ) : <EmptyState title="No rooms found" text={rooms.length ? "Try a different search or room type." : "There are no rooms available right now."} />}
    </main>
  );
}

function RoomCard({ room, index }) {
  const image = room.image || roomImages[room.roomType] || fallbackImage;
  return (
    <article className="room-card">
      <div className="room-photo-wrap">
        <img className="room-photo" src={image} alt={`${room.roomType} room`} onError={(event) => { event.currentTarget.src = fallbackImage; }} />
        <span className="room-number">ROOM {room.roomNumber}</span>
      </div>
      <div className="room-card-content">
        <div className="room-type-line"><p className="room-type">{room.roomType} room</p><span className="room-capacity">Up to {room.capacity} guests</span></div>
        <h2>{room.description || `A welcoming ${room.roomType.toLowerCase()} escape.`}</h2>
        <div className="room-card-bottom"><p className="room-price">{money(room.price)} <span>/ night</span></p><Link className="round-link" to={`/book/${room._id}`} aria-label={`Book room ${room.roomNumber}`}>↗</Link></div>
      </div>
      <span className="card-index">0{index + 1}</span>
    </article>
  );
}

function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const isAdminLogin = mode === "admin";
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/rooms"} replace />;

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const details = Object.fromEntries(form.entries());
    try {
      if (isRegister) {
        await api("/auth/register", { method: "POST", body: JSON.stringify(details) });
      }
      const session = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: details.email, password: details.password })
      });
      if (isAdminLogin && session.user.role !== "admin") {
        setMessage("This account does not have administrator access.");
        return;
      }
      login(session);
      navigate(session.user.role === "admin" ? "/admin" : "/rooms", { replace: true });
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-photo" role="img" aria-label="Warmly lit hotel room" />
      <section className="auth-panel">
        <div className="auth-inner">
          <p className="eyebrow eyebrow-dark">{isRegister ? "A WARM WELCOME AWAITS" : isAdminLogin ? "ADMINISTRATOR ACCESS" : "WELCOME BACK"}</p>
          <h1>{isRegister ? "Create your account." : isAdminLogin ? "Welcome to the dashboard." : "Good to see you again."}</h1>
          <p className="auth-subtitle">{isRegister ? "Save your plans and keep every stay close." : isAdminLogin ? "Sign in with your administrator account to manage GrandStay." : "Sign in to find your next stay or manage a booking."}</p>
          <form className="form-stack" onSubmit={submit}>
            {isRegister && <Field label="Full name" name="name" autoComplete="name" minLength={3} maxLength={80} required />}
            <Field label="Email address" name="email" type="email" autoComplete="email" required />
            {isRegister && <Field label="Phone number" name="phone" type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} placeholder="10-digit number" autoComplete="tel" required />}
            <Field label="Password" name="password" type="password" minLength={4} autoComplete={isRegister ? "new-password" : "current-password"} required />
            {isRegister && <Field label="Confirm password" name="confirmPassword" type="password" minLength={4} autoComplete="new-password" required />}
            {message && <p className="form-message" role="alert">{message}</p>}
            <button className="button button-dark submit-button" disabled={busy}>{busy ? "One moment…" : isRegister ? "Create account" : isAdminLogin ? "Admin sign in" : "Sign in"} <span aria-hidden="true">→</span></button>
          </form>
          <p className="auth-switch">{isRegister ? "Already have an account?" : isAdminLogin ? "A guest?" : "New to GrandStay?"} <Link to={isRegister || isAdminLogin ? "/login" : "/register"}>{isRegister || isAdminLogin ? "Sign in as a guest" : "Create an account"}</Link></p>
          {!isRegister && !isAdminLogin && <p className="auth-switch">Administrator? <Link to="/admin/login">Admin sign in</Link></p>}
        </div>
      </section>
    </main>
  );
}

function Field({ label, ...props }) {
  return <label className="form-field"><span>{label}</span><input {...props} /></label>;
}

function RequireUser({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function RequireAdmin({ children }) {
  const { user } = useAuth();
  return user?.role === "admin" ? children : <Navigate to={user ? "/rooms" : "/admin/login"} replace />;
}

function BookingPage() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const nights = arrival && departure ? Math.max(0, Math.round((new Date(`${departure}T00:00:00`) - new Date(`${arrival}T00:00:00`)) / 86400000)) : 0;

  useEffect(() => {
    api("/rooms").then((items) => {
      const selected = items.find((item) => item._id === roomId);
      if (!selected) throw new Error("This room could not be found.");
      setRoom(selected);
      setGuests(1);
    }).catch((err) => setMessage(err.message));
  }, [roomId]);

  async function submit(event) {
    event.preventDefault();
    if (!room || nights < 1) return;
    setMessage("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      await api("/bookings", {
        method: "POST",
        body: JSON.stringify({
          roomId,
          guestName: form.get("guestName"),
          phone: form.get("phone"),
          checkIn: arrival,
          checkOut: departure,
          guests: Number(guests)
        })
      });
      navigate("/bookings", { state: { notice: "Your stay is confirmed. You can review it below." } });
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container page-container booking-page">
      <PageIntro eyebrow="MAKE IT YOURS" title="Reserve your stay." description="Choose your dates and we’ll take care of the details." />
      {room && (
        <div className="booking-layout">
          <section className="booking-room">
            <img src={room.image || roomImages[room.roomType] || fallbackImage} alt={`${room.roomType} room`} onError={(event) => { event.currentTarget.src = fallbackImage; }} />
            <div className="booking-room-details"><p className="eyebrow eyebrow-dark">ROOM {room.roomNumber}</p><h2>{room.roomType} room</h2><p>{room.description || "A considered space for a comfortable stay."}</p><p className="room-price">{money(room.price)} <span>/ night</span></p><p className="muted-copy">Maximum {room.capacity} guests</p></div>
          </section>
          <form className="booking-form form-stack" onSubmit={submit}>
            <h2>Your details</h2>
            <Field label="Guest name" name="guestName" defaultValue={user.name} minLength={3} maxLength={80} pattern="[A-Za-z ]{3,80}" autoComplete="name" required />
            <Field label="Phone number" name="phone" defaultValue={user.phone || ""} type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel" required />
            <div className="date-fields">
              <Field label="Check-in" type="date" name="checkIn" min={today()} value={arrival} onChange={(event) => { setArrival(event.target.value); if (departure && departure <= event.target.value) setDeparture(""); }} required />
              <Field label="Check-out" type="date" name="checkOut" min={arrival || today()} value={departure} onChange={(event) => setDeparture(event.target.value)} required />
            </div>
            <label className="form-field"><span>Guests</span><select value={guests} onChange={(event) => setGuests(event.target.value)}>{Array.from({ length: room.capacity }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {index ? "guests" : "guest"}</option>)}</select></label>
            <div className="booking-total"><span>{nights} {nights === 1 ? "night" : "nights"}</span><strong>{money(nights * room.price)}</strong></div>
            {message && <p className="form-message" role="alert">{message}</p>}
            <button className="button button-dark submit-button" disabled={busy || !arrival || !departure || nights < 1}>{busy ? "Confirming…" : "Confirm booking"} <span aria-hidden="true">→</span></button>
            <p className="form-hint">Your reservation will be confirmed. Payment is not collected in this demo.</p>
          </form>
        </div>
      )}
      {!room && !message && <Loading text="Preparing your booking…" />}
      {!room && message && <ErrorPanel message={message} />}
    </main>
  );
}

function Bookings() {
  const navigate = useNavigate();
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [busyId, setBusyId] = useState("");
  async function load() {
    try {
      setBookings(await api("/bookings/mine"));
    } catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => { load(); }, []);

  async function cancel(bookingId) {
    if (!window.confirm("Cancel this reservation?")) return;
    setBusyId(bookingId);
    setError("");
    try {
      await api(`/bookings/${bookingId}/cancel`, { method: "PATCH" });
      setNotice("Your reservation has been cancelled.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <main className="container page-container">
      <PageIntro eyebrow="YOUR GRANDSTAY ACCOUNT" title="Your stays." description="All your plans, together in one place." />
      {notice && <p className="notice" role="status">{notice}</p>}
      {error && <ErrorPanel message={error} />}
      {bookings.length ? <div className="booking-list">{bookings.map((booking) => (
        <article className="booking-card" key={booking._id}>
          <div className="booking-card-image"><img src={booking.room?.image || roomImages[booking.room?.roomType] || fallbackImage} alt="" onError={(event) => { event.currentTarget.src = fallbackImage; }} /></div>
          <div className="booking-card-info">
            <div className="booking-heading"><div><p className="eyebrow eyebrow-dark">{booking.bookingId}</p><h2>{booking.room?.roomType || "Room"} · {booking.room?.roomNumber || "Unavailable"}</h2></div><Status value={booking.bookingStatus} /></div>
            <p className="booking-dates">{dateLabel(booking.checkIn)} <span>→</span> {dateLabel(booking.checkOut)}</p>
            <p className="booking-meta">{booking.nights} {booking.nights === 1 ? "night" : "nights"} <span>·</span> {booking.guests} {booking.guests === 1 ? "guest" : "guests"} <span>·</span> {money(booking.totalAmount)}</p>
            {booking.bookingStatus !== "Cancelled" && <button className="text-button" disabled={busyId === booking._id} onClick={() => cancel(booking._id)}>{busyId === booking._id ? "Cancelling…" : "Cancel reservation"}</button>}
          </div>
        </article>
      ))}</div> : !error && <EmptyState title="Your next stay is waiting." text="Explore the collection and book a room when you’re ready." action={<button className="button button-dark" onClick={() => navigate("/rooms")}>Explore rooms <span aria-hidden="true">→</span></button>} />}
    </main>
  );
}

function Status({ value }) {
  return <span className={`status status-${String(value).toLowerCase()}`}>{value}</span>;
}

function Admin() {
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    try {
      const [roomData, userData, bookingData] = await Promise.all([api("/rooms"), api("/auth/users"), api("/bookings")]);
      setRooms(roomData);
      setUsers(userData);
      setBookings(bookingData);
    } catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => { refresh(); }, []);

  async function addRoom(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const room = Object.fromEntries(form.entries());
    room.price = Number(room.price);
    room.capacity = Number(room.capacity);
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await api("/rooms", { method: "POST", body: JSON.stringify(room) });
      formElement.reset();
      setNotice("Room added to the collection.");
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteRoom(room) {
    if (!window.confirm(`Delete room ${room.roomNumber}?`)) return;
    setError("");
    try {
      await api(`/rooms/${room._id}`, { method: "DELETE" });
      setNotice(`Room ${room.roomNumber} has been deleted.`);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  const paidRevenue = bookings.filter((booking) => booking.paymentStatus === "Paid").reduce((total, booking) => total + booking.totalAmount, 0);
  return (
    <main className="container page-container admin-page">
      <PageIntro eyebrow="GRANDSTAY MANAGEMENT" title="A clear view of every stay." description="Manage the room collection and keep up with your guests." />
      <div className="admin-stats">
        <Stat label="Rooms" value={rooms.length} /><Stat label="Available" value={rooms.filter((room) => room.status === "Available").length} /><Stat label="Guests" value={users.length} /><Stat label="Bookings" value={bookings.length} /><Stat label="Paid revenue" value={money(paidRevenue)} />
      </div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {error && <ErrorPanel message={error} />}
      <div className="admin-layout">
        <section className="admin-section"><div className="section-title"><div><p className="eyebrow eyebrow-dark">THE COLLECTION</p><h2>Rooms</h2></div><span>{rooms.length} total</span></div>
          {rooms.length ? <div className="table-scroll"><table><thead><tr><th>Room</th><th>Type</th><th>Nightly rate</th><th>Capacity</th><th>Status</th><th /></tr></thead><tbody>{rooms.map((room) => <tr key={room._id}><td>{room.roomNumber}</td><td>{room.roomType}</td><td>{money(room.price)}</td><td>{room.capacity}</td><td><Status value={room.status} /></td><td><button className="text-button danger-text" onClick={() => deleteRoom(room)}>Remove</button></td></tr>)}</tbody></table></div> : <p className="muted-copy">No rooms have been added yet.</p>}
        </section>
        <form className="admin-section add-room-form form-stack" onSubmit={addRoom}>
          <div><p className="eyebrow eyebrow-dark">GROW THE COLLECTION</p><h2>Add a room</h2></div>
          <Field label="Room number" name="roomNumber" maxLength={20} required />
          <label className="form-field"><span>Room type</span><select name="roomType" required><option>Standard</option><option>Deluxe</option><option>Executive</option><option>Suite</option></select></label>
          <div className="date-fields"><Field label="Price per night (₹)" name="price" type="number" min="1" step="1" required /><Field label="Guest capacity" name="capacity" type="number" min="1" max="20" required /></div>
          <button className="button button-dark submit-button" disabled={busy}>{busy ? "Adding…" : "Add room"} <span aria-hidden="true">→</span></button>
        </form>
      </div>
      <section className="admin-section admin-bookings"><div className="section-title"><div><p className="eyebrow eyebrow-dark">GUEST JOURNEY</p><h2>Recent bookings</h2></div><span>{bookings.length} total</span></div>
        {bookings.length ? <div className="table-scroll"><table><thead><tr><th>Booking</th><th>Guest</th><th>Room</th><th>Dates</th><th>Guests</th><th>Status</th></tr></thead><tbody>{bookings.slice(0, 10).map((booking) => <tr key={booking._id}><td>{booking.bookingId}</td><td>{booking.user?.name || booking.guestName}</td><td>{booking.room?.roomType} · {booking.room?.roomNumber}</td><td>{dateLabel(booking.checkIn)} – {dateLabel(booking.checkOut)}</td><td>{booking.guests}</td><td><Status value={booking.bookingStatus} /></td></tr>)}</tbody></table></div> : <p className="muted-copy">No bookings yet.</p>}
      </section>
    </main>
  );
}

function Stat({ label, value }) {
  return <div className="admin-stat"><span>{label}</span><strong>{value}</strong></div>;
}

function Loading({ text }) {
  return <div className="loading" role="status"><span className="spinner" />{text}</div>;
}

function ErrorPanel({ message }) {
  return <div className="error-panel" role="alert"><strong>Something went wrong</strong><span>{message}</span></div>;
}

function EmptyState({ title, text, action }) {
  return <div className="empty-state"><span className="empty-mark">G</span><h2>{title}</h2><p>{text}</p>{action}</div>;
}

function NotFound() {
  return <main className="container page-container"><EmptyState title="This page wandered off." text="The page you’re looking for isn’t here." action={<Link className="button button-dark" to="/">Back to GrandStay <span aria-hidden="true">→</span></Link>} /></main>;
}

function Footer() {
  return <footer className="site-footer"><div className="container footer-inner"><Link className="brand footer-brand" to="/"><span className="brand-mark">G</span> GrandStay</Link><span>Room for a little more wonder.</span><span>© {new Date().getFullYear()} GrandStay</span></div></footer>;
}

export default App;
