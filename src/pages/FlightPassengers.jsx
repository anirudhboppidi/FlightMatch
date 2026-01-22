import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Layout from '../components/Layout';

const FlightPassengers = () => {
  const { flightId } = useParams();
  const { user } = useAuth();
  const [flight, setFlight] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFlightAndPassengers();
  }, [flightId]);

  const fetchFlightAndPassengers = async () => {
    const { data: flightData } = await supabase
      .from('flights')
      .select('*')
      .eq('id', flightId)
      .single();

    if (flightData) {
      setFlight(flightData);
    }

    const { data: passengersData } = await supabase
      .from('user_flights')
      .select(`
        *,
        profiles:user_id (
          id,
          full_name,
          avatar_url,
          bio
        )
      `)
      .eq('flight_id', flightId)
      .neq('user_id', user.id);

    if (passengersData) {
      setPassengers(passengersData);
    }

    setLoading(false);
  };

  const getLookingForLabel = (value) => {
    const labels = {
      cab_share: 'Cab Share',
      networking: 'Networking',
      travel_buddy: 'Travel Buddy',
      just_chat: 'Just Chat',
    };
    return labels[value] || value;
  };

  const getPurposeLabel = (value) => {
    const labels = {
      leisure: 'Leisure',
      business: 'Business',
      family: 'Family Visit',
    };
    return labels[value] || value;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Flight Header */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{flight?.flight_number}</h1>
                <p className="text-gray-600">
                  {flight?.departure_city} → {flight?.arrival_city}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-medium text-gray-900">
                {flight?.departure_date && new Date(flight.departure_date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
              <p className="text-gray-600">{passengers.length} fellow passenger{passengers.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
        </div>

        {/* Passengers List */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Fellow Passengers</h2>

          {passengers.length === 0 ? (
            <div className="card text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No passengers yet</h3>
              <p className="text-gray-600">You're the first one! Share this flight with friends.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {passengers.map((passenger) => (
                <div key={passenger.id} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {passenger.profiles?.full_name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {passenger.profiles?.full_name || 'Anonymous'}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          Traveling for {getPurposeLabel(passenger.purpose)}
                        </p>
                        {passenger.profiles?.bio && (
                          <p className="text-gray-500 text-sm mt-1">{passenger.profiles.bio}</p>
                        )}
                        {passenger.looking_for?.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {passenger.looking_for.map((item) => (
                              <span
                                key={item}
                                className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full"
                              >
                                {getLookingForLabel(item)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <Link
                      to={`/chat/${passenger.user_id}`}
                      className="btn btn-primary text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      Message
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Back Link */}
        <Link to="/" className="inline-flex items-center text-blue-600 hover:underline">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </Link>
      </div>
    </Layout>
  );
};

export default FlightPassengers;
