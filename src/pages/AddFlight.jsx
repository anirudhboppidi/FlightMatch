import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Layout from '../components/Layout';

const AddFlight = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    flightNumber: '',
    departureDate: '',
    departureCity: '',
    arrivalCity: '',
    purpose: 'leisure',
    lookingFor: [],
  });

  const purposes = [
    { value: 'leisure', label: 'Leisure' },
    { value: 'business', label: 'Business' },
    { value: 'family', label: 'Family Visit' },
  ];

  const lookingForOptions = [
    { value: 'cab_share', label: 'Cab/Ride Share' },
    { value: 'networking', label: 'Networking' },
    { value: 'travel_buddy', label: 'Travel Buddy' },
    { value: 'just_chat', label: 'Just Chat' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLookingForChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      lookingFor: prev.lookingFor.includes(value)
        ? prev.lookingFor.filter((v) => v !== value)
        : [...prev.lookingFor, value],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let { data: existingFlight } = await supabase
        .from('flights')
        .select('id')
        .eq('flight_number', formData.flightNumber.toUpperCase())
        .eq('departure_date', formData.departureDate)
        .single();

      let flightId;

      if (existingFlight) {
        flightId = existingFlight.id;
      } else {
        const { data: newFlight, error: flightError } = await supabase
          .from('flights')
          .insert({
            flight_number: formData.flightNumber.toUpperCase(),
            departure_date: formData.departureDate,
            departure_city: formData.departureCity,
            arrival_city: formData.arrivalCity,
          })
          .select()
          .single();

        if (flightError) throw flightError;
        flightId = newFlight.id;
      }

      const { error: userFlightError } = await supabase
        .from('user_flights')
        .insert({
          user_id: user.id,
          flight_id: flightId,
          purpose: formData.purpose,
          looking_for: formData.lookingFor,
        });

      if (userFlightError) {
        if (userFlightError.code === '23505') {
          setError('You have already added this flight.');
        } else {
          throw userFlightError;
        }
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error('Error adding flight:', err);
      setError('Failed to add flight. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add a Flight</h1>
          <p className="text-gray-600 mt-1">
            Enter your flight details to connect with fellow passengers.
          </p>
        </div>

        <div className="card">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Flight Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Flight Number *
              </label>
              <input
                type="text"
                name="flightNumber"
                value={formData.flightNumber}
                onChange={handleChange}
                className="input uppercase"
                placeholder="e.g., AA1234"
                required
              />
              <p className="text-gray-500 text-sm mt-1">
                Enter the airline code and flight number
              </p>
            </div>

            {/* Departure Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Departure Date *
              </label>
              <input
                type="date"
                name="departureDate"
                value={formData.departureDate}
                onChange={handleChange}
                min={minDate}
                className="input"
                required
              />
            </div>

            {/* Cities */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  From *
                </label>
                <input
                  type="text"
                  name="departureCity"
                  value={formData.departureCity}
                  onChange={handleChange}
                  className="input"
                  placeholder="e.g., Austin"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  To *
                </label>
                <input
                  type="text"
                  name="arrivalCity"
                  value={formData.arrivalCity}
                  onChange={handleChange}
                  className="input"
                  placeholder="e.g., New York"
                  required
                />
              </div>
            </div>

            {/* Purpose */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Travel Purpose
              </label>
              <div className="flex gap-3">
                {purposes.map((purpose) => (
                  <button
                    key={purpose.value}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, purpose: purpose.value }))}
                    className={`px-4 py-2 rounded-lg border transition-all ${
                      formData.purpose === purpose.value
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {purpose.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Looking For */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                I'm looking for (optional)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {lookingForOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleLookingForChange(option.value)}
                    className={`px-4 py-3 rounded-lg border text-left transition-all ${
                      formData.lookingFor.includes(option.value)
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary flex-1"
              >
                {loading ? 'Adding...' : 'Add Flight'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default AddFlight;
