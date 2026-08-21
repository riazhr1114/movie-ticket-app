const http = require("http");
const fs = require("fs");

const PORT = 3000;
const HOST = "0.0.0.0";

const server = http.createServer((req, res) => {

  // Enable access from any origin
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle browser preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Home page
  if (req.method === "GET" && req.url === "/") {

    res.writeHead(200, {
      "Content-Type": "text/html"
    });

    res.end(`
<!DOCTYPE html>
<html>
<head>
  <title>Movie Ticket Booking</title>

  <style>
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: Arial, sans-serif;
      background: #f5f5f5;
    }

    header {
      background: #e51937;
      color: white;
      padding: 20px 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    header h1 {
      margin: 0;
    }

    .hero {
      background: linear-gradient(135deg, #1f1f1f, #444);
      color: white;
      padding: 50px 20px;
      text-align: center;
    }

    .hero h2 {
      font-size: 36px;
      margin-bottom: 10px;
    }

    .container {
      max-width: 1100px;
      margin: 30px auto;
      padding: 0 20px;
    }

    .movies {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 25px;
    }

    .movie {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(0,0,0,0.12);
    }

    .poster {
      height: 220px;
      background: linear-gradient(135deg, #222, #e51937);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 60px;
    }

    .movie-content {
      padding: 20px;
    }

    .movie h3 {
      margin-top: 0;
      font-size: 23px;
    }

    .genre {
      color: #666;
    }

    .price {
      font-size: 20px;
      font-weight: bold;
    }

    .seats {
      color: #168a3a;
      font-weight: bold;
    }

    button {
      width: 100%;
      padding: 13px;
      border: none;
      border-radius: 6px;
      background: #e51937;
      color: white;
      font-size: 16px;
      cursor: pointer;
    }

    button:hover {
      background: #c9142e;
    }

    input {
      width: 100%;
      padding: 11px;
      margin: 10px 0 15px;
      border: 1px solid #ccc;
      border-radius: 6px;
    }

    #message {
      margin: 25px 0;
      padding: 15px;
      border-radius: 6px;
      font-weight: bold;
    }

    footer {
      background: #222;
      color: white;
      text-align: center;
      padding: 25px;
      margin-top: 50px;
    }
  </style>
</head>

<body>

<header>
  <h1>🎬 BookMyMovie</h1>
  <span>Movies | Tickets | Bookings</span>
</header>

<section class="hero">
  <h2>Book Your Movie Tickets</h2>
  <p>Choose your favorite movie and reserve your seats.</p>
</section>

<div class="container">

  <h2>Now Showing</h2>

  <div id="movies" class="movies"></div>

  <div id="message"></div>

</div>

<footer>
  Movie Ticket Booking Application | Powered by Node.js
</footer>

<script>

async function loadMovies() {

  const response = await fetch("/movies");
  const movies = await response.json();

  const container = document.getElementById("movies");

  container.innerHTML = "";

  movies.forEach(movie => {

    const card = document.createElement("div");

    card.className = "movie";

    card.innerHTML = \`
      <div class="poster">🎬</div>

      <div class="movie-content">

        <h3>\${movie.title}</h3>

        <p class="genre">\${movie.genre}</p>

        <p class="price">
          Ticket Price: ₹\${movie.price}
        </p>

        <p class="seats">
          \${movie.availableSeats} seats available
        </p>

        <input
          type="number"
          id="seat-\${movie.id}"
          min="1"
          max="\${movie.availableSeats}"
          value="1"
        >

        <button onclick="bookTicket(\${movie.id})">
          Book Tickets
        </button>

      </div>
    \`;

    container.appendChild(card);

  });
}


async function bookTicket(movieId) {

  const seats =
    Number(document.getElementById("seat-" + movieId).value);

  if (seats <= 0) {
    alert("Please select at least one seat.");
    return;
  }

  const response = await fetch("/book", {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({
      movieId: movieId,
      seats: seats
    })

  });

  const result = await response.json();

  const message =
    document.getElementById("message");

  if (response.ok) {

    message.style.background = "#d4edda";
    message.style.color = "#155724";

    message.innerHTML =
      "✅ " + result.message +
      "<br>Booking ID: " + result.booking.id +
      "<br>Movie: " + result.booking.movie +
      "<br>Seats: " + result.booking.seats +
      "<br>Total: ₹" + result.booking.total;

    loadMovies();

  } else {

    message.style.background = "#f8d7da";
    message.style.color = "#721c24";

    message.innerText = "❌ " + result.error;

  }

}

loadMovies();

</script>

</body>
</html>
    `);

    return;
  }


  // Get movies
  if (req.method === "GET" && req.url === "/movies") {

    const data = JSON.parse(
      fs.readFileSync("index.json", "utf8")
    );

    res.writeHead(200, {
      "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data.movies));

    return;
  }


  // Book ticket
  if (req.method === "POST" && req.url === "/book") {

    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {

      try {

        const request = JSON.parse(body);

        const movieId = Number(request.movieId);
        const seats = Number(request.seats);

        const data = JSON.parse(
          fs.readFileSync("index.json", "utf8")
        );

        const movie = data.movies.find(
          m => m.id === movieId
        );

        if (!movie) {

          res.writeHead(404, {
            "Content-Type": "application/json"
          });

          res.end(JSON.stringify({
            error: "Movie not found"
          }));

          return;
        }

        if (seats <= 0) {

          res.writeHead(400, {
            "Content-Type": "application/json"
          });

          res.end(JSON.stringify({
            error: "Invalid number of seats"
          }));

          return;
        }

        if (seats > movie.availableSeats) {

          res.writeHead(400, {
            "Content-Type": "application/json"
          });

          res.end(JSON.stringify({
            error: "Not enough seats available"
          }));

          return;
        }

        movie.availableSeats -= seats;

        const booking = {
          id: data.bookings.length + 1,
          movie: movie.title,
          seats: seats,
          total: seats * movie.price
        };

        data.bookings.push(booking);

        fs.writeFileSync(
          "index.json",
          JSON.stringify(data, null, 2)
        );

        res.writeHead(200, {
          "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
          message: "Ticket booked successfully!",
          booking: booking
        }));

      } catch (error) {

        res.writeHead(400, {
          "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
          error: "Invalid request"
        }));

      }

    });

    return;
  }


  // Health check
  if (req.method === "GET" && req.url === "/health") {

    res.writeHead(200, {
      "Content-Type": "application/json"
    });

    res.end(JSON.stringify({
      status: "UP",
      port: PORT
    }));

    return;
  }


  // Not found
  res.writeHead(404, {
    "Content-Type": "application/json"
  });

  res.end(JSON.stringify({
    error: "Route not found"
  }));

});


server.listen(PORT, HOST, () => {

  console.log(
    `Movie Ticket App running on http://${HOST}:${PORT}`
  );

});
