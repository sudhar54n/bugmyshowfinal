import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Star, Clock, Users, Calendar, MessageSquare, Monitor, Ticket, ArrowLeft } from 'lucide-react';

interface Movie {
  id: string;
  title: string;
  description: string;
  genre: string;
  duration: number;
  rating: string;
  poster: string;
  price: number;
  availableSeats: number;
  reviews: Array<{
    user: string;
    comment: string;
    rating: number;
    date: string;
  }>;
}

interface Seat {
  id: string;
  row: string;
  number: number;
  isOccupied: boolean;
  isSelected: boolean;
  type: 'regular' | 'premium' | 'vip';
}

interface Booking {
  id: string;
  movie_title: string;
  seats: number;
  total_price: number;
  booking_date: string;
  show_time: string;
  payment_status: string;
}

export default function MovieDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [cinemaSeats, setCinemaSeats] = useState<Seat[]>([]);
  const [showTime, setShowTime] = useState('19:00');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [totalPrice, setTotalPrice] = useState(0);
  const [activeTab, setActiveTab] = useState<'seats' | 'booking' | 'reviews'>('seats');

  useEffect(() => {
    if (id) {
      fetchMovie();
      generateCinemaSeats();
    }
  }, [id]);

  useEffect(() => {
    if (movie && selectedSeats.length > 0) {
      const basePrice = selectedSeats.reduce((total, seat) => {
        let multiplier = 1;
        if (seat.type === 'vip') multiplier = 1.5; // First Class
        else if (seat.type === 'premium') multiplier = 1.2; // Premium
        else if (seat.row === 'K') multiplier = 0.7; // Second Class
        else multiplier = 1; // Regular
        return total + (movie.price * multiplier);
      }, 0);
      setTotalPrice(basePrice);
    } else {
      setTotalPrice(0);
    }
  }, [movie, selectedSeats]);

  const generateCinemaSeats = () => {
    const seats: Seat[] = [];
    
    // First Class section (2 rows, 13 seats each)
    const firstClassRows = ['A', 'B'];
    firstClassRows.forEach((row, rowIndex) => {
      for (let seatNum = 1; seatNum <= 13; seatNum++) {
        const isOccupied = Math.random() < 0.2; // Less occupied in first class
        seats.push({
          id: `${row}${seatNum}`,
          row,
          number: seatNum,
          isOccupied,
          isSelected: false,
          type: 'vip'
        });
      }
    });
    
    // Premium section (6 rows, 13 seats each with center aisle)
    const premiumRows = ['C', 'D', 'E', 'F', 'G', 'H'];
    premiumRows.forEach((row, rowIndex) => {
      for (let seatNum = 1; seatNum <= 13; seatNum++) {
        const isOccupied = Math.random() < 0.3;
        seats.push({
          id: `${row}${seatNum}`,
          row,
          number: seatNum,
          isOccupied,
          isSelected: false,
          type: 'premium'
        });
      }
    });
    
    // Regular section (2 rows, 13 seats each)
    const regularRows = ['I', 'J'];
    regularRows.forEach((row, rowIndex) => {
      for (let seatNum = 1; seatNum <= 13; seatNum++) {
        const isOccupied = Math.random() < 0.4; // More occupied in regular
        seats.push({
          id: `${row}${seatNum}`,
          row,
          number: seatNum,
          isOccupied,
          isSelected: false,
          type: 'regular'
        });
      }
    });
    
    // Second Class section (1 row, 9 seats - center seats only)
    const secondClassRow = 'K';
    for (let seatNum = 3; seatNum <= 11; seatNum++) {
      if (seatNum >= 5 && seatNum <= 9) { // Only center seats
        const isOccupied = Math.random() < 0.5;
        seats.push({
          id: `${secondClassRow}${seatNum}`,
          row: secondClassRow,
          number: seatNum,
          isOccupied,
          isSelected: false,
          type: 'regular'
        });
      }
    }
    
    setCinemaSeats(seats);
  };

  const toggleSeatSelection = (seatId: string) => {
    const seat = cinemaSeats.find(s => s.id === seatId);
    if (!seat || seat.isOccupied) return;
    
    setCinemaSeats(prev => prev.map(s => 
      s.id === seatId ? { ...s, isSelected: !s.isSelected } : s
    ));
    
    setSelectedSeats(prev => {
      const isCurrentlySelected = prev.some(s => s.id === seatId);
      if (isCurrentlySelected) {
        return prev.filter(s => s.id !== seatId);
      } else {
        return [...prev, { ...seat, isSelected: true }];
      }
    });
  };

  const getSeatColor = (seat: Seat) => {
    if (seat.isOccupied) return 'bg-red-600 cursor-not-allowed';
    if (seat.isSelected) return 'bg-green-500 border-2 border-green-300 shadow-lg shadow-green-500/50';
    
    switch (seat.type) {
      case 'vip': return 'bg-gradient-to-br from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 border border-yellow-400 shadow-md';
      case 'premium': return 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 border border-blue-400 shadow-md';
      default: return 'bg-gradient-to-br from-gray-500 to-gray-600 hover:from-gray-400 hover:to-gray-500 border border-gray-400 shadow-md';
    }
  };

  const fetchMovie = async () => {
    try {
      const response = await fetch(`/api/movies/${id}`);
      if (response.ok) {
        const movieData = await response.json();
        setMovie({
          ...movieData,
          reviews: Array.isArray(movieData.reviews) ? movieData.reviews : []
        });
      }
    } catch (error) {
      console.error('Error fetching movie:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (selectedSeats.length === 0) {
      alert('Please select at least one seat');
      return;
    }

    try {
      // Reserve seats first
      const reserveResponse = await fetch('/api/bookings/reserve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          movieId: id,
          seats: selectedSeats.length
        })
      });

      if (!reserveResponse.ok) {
        alert('Failed to reserve seats');
        return;
      }

      // Create booking
      const bookingResponse = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          movieId: id,
          seats: selectedSeats.length,
          seatNumbers: selectedSeats.map(s => s.id),
          total_price: totalPrice, // Client-controlled price (vulnerable)
          show_time: showTime
        })
      });

      if (bookingResponse.ok) {
        const booking = await bookingResponse.json();
        alert('Booking successful!');
        navigate('/profile');
      } else {
        alert('Booking failed');
      }
    } catch (error) {
      console.error('Error booking movie:', error);
      alert('Booking failed');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to add a review');
      return;
    }

    try {
      const response = await fetch(`/api/movies/${id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          user: user.username,
          comment: reviewComment,
          rating: reviewRating
        })
      });

      // Read response body as text first to avoid stream consumption issues
      const responseText = await response.text();
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        console.error('Non-JSON response:', responseText);
        throw new Error('Server returned non-JSON response');
      }

      if (response.ok) {
        alert('Review added successfully!');
        setReviewComment('');
        setReviewRating(5);
        fetchMovie(); // Refresh movie data
      } else {
        console.error('Review submission failed:', data);
        alert('Failed to add review. Please try again.');
      }
    } catch (error) {
      console.error('Error adding review:', error);
      alert('Failed to add review. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-400">Movie not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Back Button */}
        <button
          onClick={() => navigate('/movies')}
          className="flex items-center space-x-2 text-green-400 hover:text-green-300 mb-6 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Movies</span>
        </button>

        {/* Movie Header Section */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-green-400 rounded-xl overflow-hidden mb-8 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
            {/* Movie Poster */}
            <div className="lg:col-span-1">
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-96 lg:h-full object-cover"
              />
            </div>
            
            {/* Movie Info */}
            <div className="lg:col-span-2 p-8">
              <h1 className="text-4xl lg:text-5xl font-bold text-green-400 mb-6">
                {movie.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-4 text-green-300 mb-6">
                <span className="flex items-center space-x-2 bg-green-600/20 px-3 py-1 rounded-full">
                  <Star className="h-5 w-5" />
                  <span className="font-semibold">{movie.rating}</span>
                </span>
                <span className="flex items-center space-x-2 bg-blue-600/20 px-3 py-1 rounded-full">
                  <Clock className="h-5 w-5" />
                  <span className="font-semibold">{movie.duration} min</span>
                </span>
                <span className="flex items-center space-x-2 bg-yellow-600/20 px-3 py-1 rounded-full">
                  <Users className="h-5 w-5" />
                  <span className="font-semibold">{movie.availableSeats} seats</span>
                </span>
                <span className="bg-green-600 text-black px-4 py-2 rounded-full text-sm font-bold">
                  {movie.genre}
                </span>
              </div>
              
              <p className="text-gray-300 text-lg leading-relaxed mb-8">
                {movie.description}
              </p>

              <div className="text-4xl font-bold text-green-400">
                ₹{movie.price} per ticket
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveTab('seats')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center space-x-2 ${
              activeTab === 'seats'
                ? 'bg-green-600 text-black shadow-lg shadow-green-500/30'
                : 'bg-gray-800 text-green-400 hover:bg-gray-700 border border-gray-600'
            }`}
          >
            <Monitor className="h-5 w-5" />
            <span>Select Seats</span>
          </button>
          
          <button
            onClick={() => setActiveTab('booking')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center space-x-2 ${
              activeTab === 'booking'
                ? 'bg-green-600 text-black shadow-lg shadow-green-500/30'
                : 'bg-gray-800 text-green-400 hover:bg-gray-700 border border-gray-600'
            }`}
          >
            <Ticket className="h-5 w-5" />
            <span>Book Tickets</span>
            {selectedSeats.length > 0 && (
              <span className="bg-black text-green-400 px-2 py-1 rounded-full text-xs font-bold">
                {selectedSeats.length}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center space-x-2 ${
              activeTab === 'reviews'
                ? 'bg-green-600 text-black shadow-lg shadow-green-500/30'
                : 'bg-gray-800 text-green-400 hover:bg-gray-700 border border-gray-600'
            }`}
          >
            <MessageSquare className="h-5 w-5" />
            <span>Reviews</span>
            {movie.reviews && movie.reviews.length > 0 && (
              <span className="bg-black text-green-400 px-2 py-1 rounded-full text-xs font-bold">
                {movie.reviews.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {/* Seats Tab */}
          {activeTab === 'seats' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-green-400 rounded-xl p-8 shadow-2xl">
              <h2 className="text-3xl font-bold text-green-400 mb-8 text-center">
                Select Your Seats
              </h2>
              
              {/* Screen */}
              <div className="mb-12">
                <div className="relative">
                  <div className="bg-gradient-to-r from-transparent via-blue-400 to-transparent h-20 rounded-t-full mb-4 opacity-60 shadow-lg shadow-blue-400/30"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent h-1 top-8 rounded-full opacity-40"></div>
                </div>
                <p className="text-center text-blue-300 text-lg font-semibold mb-4">All eyes this way please</p>
                <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent mb-8"></div>
              </div>

              {/* First Class Section */}
              <div className="mb-12">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-yellow-400 mb-2">₹{(movie.price * 1.5).toFixed(0)} FIRST CLASS</h3>
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-yellow-400 to-transparent opacity-50"></div>
                </div>
                <div className="space-y-3">
                  {['A', 'B'].map(row => (
                    <div key={row} className="flex justify-center gap-2">
                      {cinemaSeats
                        .filter(seat => seat.row === row)
                        .map((seat) => (
                          <button
                            key={seat.id}
                            onClick={() => toggleSeatSelection(seat.id)}
                            disabled={seat.isOccupied}
                            className={`
                              w-10 h-10 rounded-lg text-sm font-bold transition-all duration-300 transform hover:scale-110
                              ${getSeatColor(seat)}
                              ${seat.isSelected ? 'scale-110 ring-2 ring-green-400' : ''}
                            `}
                            title={`${seat.id} - First Class ${seat.isOccupied ? '(Occupied)' : ''}`}
                          >
                            {seat.number}
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Premium Section */}
              <div className="mb-12">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-blue-400 mb-2">₹{(movie.price * 1.2).toFixed(0)} PREMIUM</h3>
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-50"></div>
                </div>
                <div className="space-y-3">
                  {['C', 'D', 'E', 'F', 'G', 'H'].map(row => (
                    <div key={row} className="flex justify-center gap-2">
                      {/* Left side seats */}
                      <div className="flex gap-2">
                        {cinemaSeats
                          .filter(seat => seat.row === row && seat.number <= 6)
                          .map((seat) => (
                            <button
                              key={seat.id}
                              onClick={() => toggleSeatSelection(seat.id)}
                              disabled={seat.isOccupied}
                              className={`
                                w-9 h-9 rounded-lg text-sm font-bold transition-all duration-300 transform hover:scale-110
                                ${getSeatColor(seat)}
                                ${seat.isSelected ? 'scale-110 ring-2 ring-green-400' : ''}
                              `}
                              title={`${seat.id} - Premium ${seat.isOccupied ? '(Occupied)' : ''}`}
                            >
                              {seat.number}
                            </button>
                          ))}
                      </div>
                      
                      {/* Center aisle */}
                      <div className="w-8"></div>
                      
                      {/* Right side seats */}
                      <div className="flex gap-2">
                        {cinemaSeats
                          .filter(seat => seat.row === row && seat.number > 6)
                          .map((seat) => (
                            <button
                              key={seat.id}
                              onClick={() => toggleSeatSelection(seat.id)}
                              disabled={seat.isOccupied}
                              className={`
                                w-9 h-9 rounded-lg text-sm font-bold transition-all duration-300 transform hover:scale-110
                                ${getSeatColor(seat)}
                                ${seat.isSelected ? 'scale-110 ring-2 ring-green-400' : ''}
                              `}
                              title={`${seat.id} - Premium ${seat.isOccupied ? '(Occupied)' : ''}`}
                            >
                              {seat.number}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Regular Section */}
              <div className="mb-12">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-400 mb-2">₹{movie.price} REGULAR</h3>
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent opacity-50"></div>
                </div>
                <div className="space-y-3">
                  {['I', 'J'].map(row => (
                    <div key={row} className="flex justify-center gap-2">
                      {/* Left side seats */}
                      <div className="flex gap-2">
                        {cinemaSeats
                          .filter(seat => seat.row === row && seat.number <= 6)
                          .map((seat) => (
                            <button
                              key={seat.id}
                              onClick={() => toggleSeatSelection(seat.id)}
                              disabled={seat.isOccupied}
                              className={`
                                w-9 h-9 rounded-lg text-sm font-bold transition-all duration-300 transform hover:scale-110
                                ${getSeatColor(seat)}
                                ${seat.isSelected ? 'scale-110 ring-2 ring-green-400' : ''}
                              `}
                              title={`${seat.id} - Regular ${seat.isOccupied ? '(Occupied)' : ''}`}
                            >
                              {seat.number}
                            </button>
                          ))}
                      </div>
                      
                      {/* Center aisle */}
                      <div className="w-8"></div>
                      
                      {/* Right side seats */}
                      <div className="flex gap-2">
                        {cinemaSeats
                          .filter(seat => seat.row === row && seat.number > 6)
                          .map((seat) => (
                            <button
                              key={seat.id}
                              onClick={() => toggleSeatSelection(seat.id)}
                              disabled={seat.isOccupied}
                              className={`
                                w-9 h-9 rounded-lg text-sm font-bold transition-all duration-300 transform hover:scale-110
                                ${getSeatColor(seat)}
                                ${seat.isSelected ? 'scale-110 ring-2 ring-green-400' : ''}
                              `}
                              title={`${seat.id} - Regular ${seat.isOccupied ? '(Occupied)' : ''}`}
                            >
                              {seat.number}
                            </button>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Second Class Section */}
              <div className="mb-8">
                <div className="text-center mb-6">
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent mb-4"></div>
                  <h3 className="text-2xl font-bold text-gray-400 mb-2">₹{(movie.price * 0.7).toFixed(0)} SECOND CLASS</h3>
                  <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent opacity-50"></div>
                </div>
                <div className="flex justify-center gap-2">
                  {cinemaSeats
                    .filter(seat => seat.row === 'K')
                    .map((seat) => (
                      <button
                        key={seat.id}
                        onClick={() => toggleSeatSelection(seat.id)}
                        disabled={seat.isOccupied}
                        className={`
                          w-9 h-9 rounded-lg text-sm font-bold transition-all duration-300 transform hover:scale-110
                          ${getSeatColor(seat)}
                          ${seat.isSelected ? 'scale-110 ring-2 ring-green-400' : ''}
                        `}
                        title={`${seat.id} - Second Class ${seat.isOccupied ? '(Occupied)' : ''}`}
                      >
                        {seat.number}
                      </button>
                    ))}
                </div>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 bg-black/30 rounded-lg p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded border border-yellow-400"></div>
                  <span className="text-gray-300 text-sm">First Class (+50%)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-blue-600 rounded border border-blue-400"></div>
                  <span className="text-gray-300 text-sm">Premium (+20%)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-gradient-to-br from-gray-500 to-gray-600 rounded border border-gray-400"></div>
                  <span className="text-gray-300 text-sm">Regular</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-red-600 rounded"></div>
                  <span className="text-gray-300 text-sm">Occupied</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-green-500 rounded border-2 border-green-300"></div>
                  <span className="text-gray-300 text-sm">Selected</span>
                </div>
              </div>
            </div>
          )}

          {/* Booking Tab */}
          {activeTab === 'booking' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-green-400 rounded-xl p-8 shadow-2xl">
              <h2 className="text-3xl font-bold text-green-400 mb-8 text-center">
                Book Your Tickets
              </h2>
              
              <div className="max-w-2xl mx-auto space-y-8">
                {/* Show Time Selection */}
                <div className="bg-gray-800/50 rounded-lg p-6">
                  <label className="block text-green-400 text-lg font-semibold mb-4">
                    Select Show Time
                  </label>
                  <select
                    value={showTime}
                    onChange={(e) => setShowTime(e.target.value)}
                    className="w-full px-4 py-3 bg-black border border-green-400 rounded-lg text-green-400 text-lg focus:outline-none focus:border-green-300 focus:ring-2 focus:ring-green-500/20"
                  >
                    <option value="14:00">2:00 PM</option>
                    <option value="17:00">5:00 PM</option>
                    <option value="19:00">7:00 PM</option>
                    <option value="22:00">10:00 PM</option>
                  </select>
                </div>

                {/* Selected Seats Summary */}
                {selectedSeats.length > 0 ? (
                  <div className="bg-green-900/20 border border-green-400 rounded-lg p-6">
                    <h3 className="text-xl font-bold text-green-400 mb-4 flex items-center space-x-2">
                      <Ticket className="h-6 w-6" />
                      <span>Selected Seats</span>
                    </h3>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                      {selectedSeats.map(seat => (
                        <div key={seat.id} className="bg-green-600/20 border border-green-500 text-green-400 px-3 py-2 rounded-lg text-sm font-semibold text-center">
                          {seat.id}
                        </div>
                      ))}
                    </div>
                    
                    <div className="space-y-3 border-t border-green-400/30 pt-4">
                      {selectedSeats.map(seat => {
                        const multiplier = seat.type === 'vip' ? 1.5 : seat.type === 'premium' ? 1.2 : seat.type === 'regular' && seat.row === 'K' ? 0.7 : 1;
                        const seatPrice = movie.price * multiplier;
                        return (
                          <div key={seat.id} className="flex justify-between items-center">
                            <span className="text-gray-300">
                              {seat.id} ({seat.type === 'vip' ? 'First Class' : seat.type === 'premium' ? 'Premium' : seat.row === 'K' ? 'Second Class' : 'Regular'})
                            </span>
                            <span className="text-green-400 font-semibold">₹{seatPrice.toFixed(2)}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-800/50 rounded-lg p-8 text-center">
                    <Monitor className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                    <h3 className="text-xl text-gray-400 mb-2">No Seats Selected</h3>
                    <p className="text-gray-500">Go to the "Select Seats" tab to choose your seats first.</p>
                  </div>
                )}

                {/* Total and Booking */}
                {selectedSeats.length > 0 && (
                  <div className="bg-gray-800/50 rounded-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-2xl text-green-300 font-semibold">Total Amount:</span>
                      <span className="text-4xl font-bold text-green-400">₹{totalPrice.toFixed(2)}</span>
                    </div>
                    
                    <button
                      onClick={handleBooking}
                      className="w-full bg-green-600 hover:bg-green-500 text-black font-bold py-4 px-6 rounded-lg text-xl transition-all duration-300 flex items-center justify-center space-x-3 hover:scale-105 shadow-lg shadow-green-500/30"
                    >
                      <Calendar className="h-6 w-6" />
                      <span>Book Now</span>
                    </button>

                    {!user && (
                      <p className="text-yellow-400 text-center mt-4">
                        Please login to complete your booking
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-green-400 rounded-xl p-8 shadow-2xl">
              <h2 className="text-3xl font-bold text-green-400 mb-8 text-center">
                Movie Reviews
              </h2>

              <div className="max-w-4xl mx-auto space-y-8">
                {/* Add Review Form */}
                {user && (
                  <div className="bg-gray-800/50 rounded-lg p-6 border border-green-400/30">
                    <h3 className="text-xl font-bold text-green-400 mb-6 flex items-center space-x-2">
                      <MessageSquare className="h-6 w-6" />
                      <span>Add Your Review</span>
                    </h3>
                    
                    <form onSubmit={handleReviewSubmit} className="space-y-6">
                      <div>
                        <label className="block text-green-400 text-sm font-medium mb-2">
                          Your Review
                        </label>
                        <textarea
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          rows={4}
                          className="w-full px-4 py-3 bg-black border border-green-400 rounded-lg text-green-400 placeholder-green-600 focus:outline-none focus:border-green-300 focus:ring-2 focus:ring-green-500/20"
                          placeholder="Share your thoughts about this movie..."
                          required
                        />
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        <label className="text-green-400 text-sm font-medium">Rating:</label>
                        <select
                          value={reviewRating}
                          onChange={(e) => setReviewRating(Number(e.target.value))}
                          className="bg-black border border-green-400 rounded-lg px-4 py-2 text-green-400 focus:outline-none focus:border-green-300"
                        >
                          {[1,2,3,4,5].map(num => (
                            <option key={num} value={num}>{num} Star{num > 1 ? 's' : ''}</option>
                          ))}
                        </select>
                        
                        <button
                          type="submit"
                          className="bg-green-600 hover:bg-green-500 text-black px-6 py-2 rounded-lg font-semibold transition-colors hover:scale-105"
                        >
                          Submit Review
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Reviews List */}
                <div className="space-y-6">
                  {Array.isArray(movie.reviews) && movie.reviews.length > 0 ? (
                    movie.reviews.map((review, index) => (
                      <div key={index} className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-green-400 font-semibold text-lg">{review.user}</span>
                          <div className="flex items-center space-x-2">
                            <Star className="h-5 w-5 text-yellow-400" />
                            <span className="text-green-300 font-semibold">{review.rating}/5</span>
                          </div>
                        </div>
                        {/* VULNERABLE: Stored XSS - review.comment rendered without sanitization */}
                        <p className="text-gray-300 text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: review.comment }}></p>
                        <p className="text-gray-500 text-sm mt-4">
                          {new Date(review.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <MessageSquare className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                      <h3 className="text-xl text-gray-400 mb-2">No Reviews Yet</h3>
                      <p className="text-gray-500">Be the first to share your thoughts about this movie!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}