/**
 * @fileoverview Admin rooms management page
 * @module pages/AdminRoomsPage
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Loader from '../components/Loader';
import formatCurrency from '../utils/formatCurrency';
import PageShell, { StatusChip, FormField, EmptyState } from '../components/PageShell';
import { getRoomImage } from '../utils/roomImages';

const AdminRoomsPage = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  // Default free amenities included with all rooms
  const DEFAULT_FREE_AMENITIES = ['Breakfast', 'WiFi', 'Air Conditioning', 'TV', 'Room Service'];
  
  const [formData, setFormData] = useState({
    code: '',
    type: 'single',
    pricePerNight: '',
    amenities: DEFAULT_FREE_AMENITIES.join(', '), // Default includes breakfast
    status: 'available',
    maxGuests: '',
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchRooms();
    }
  }, [user]);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await api.get('/rooms');
      setRooms(response.data.data.rooms || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const amenitiesArray = formData.amenities
        ? formData.amenities.split(',').map((a) => a.trim())
        : [];

      const roomData = {
        code: formData.code,
        type: formData.type,
        pricePerNight: Number(formData.pricePerNight),
        amenities: amenitiesArray,
        status: formData.status,
        maxGuests: Number(formData.maxGuests),
      };

      if (editingRoom) {
        await api.put(`/rooms/${editingRoom.id}`, roomData);
      } else {
        await api.post('/rooms', roomData);
      }

      setShowForm(false);
      setEditingRoom(null);
      setFormData({
        code: '',
        type: 'single',
        pricePerNight: '',
        amenities: DEFAULT_FREE_AMENITIES.join(', '), // Default includes breakfast
        status: 'available',
        maxGuests: '',
      });
      // Refresh rooms list to show new/updated room
      fetchRooms();
    } catch (err) {
      const apiMessage = err.response?.data?.message;
      const friendly =
        apiMessage && apiMessage.toLowerCase().includes('code')
          ? 'Room code already exists'
          : apiMessage || 'Failed to save room';
      setError(friendly);
    }
  };

  const handleEdit = (room) => {
    setEditingRoom({ id: room._id || room.id });
    setFormData({
      code: room.code,
      type: room.type,
      pricePerNight: room.pricePerNight,
      amenities: room.amenities?.join(', ') || '',
      status: room.status,
      maxGuests: room.maxGuests,
    });
    setShowForm(true);
  };

  const handleDelete = async (roomId) => {
    if (!window.confirm('Are you sure you want to delete this room?')) {
      return;
    }

    try {
      await api.delete(`/rooms/${roomId}`);
      // Remove from local state immediately for instant UI update
      setRooms((prevRooms) => prevRooms.filter((room) => (room._id || room.id) !== roomId));
      // Also refetch to ensure consistency
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete room');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingRoom(null);
    setFormData({
      code: '',
      type: 'single',
      pricePerNight: '',
      amenities: '',
      status: 'available',
      maxGuests: '',
    });
  };

  if (user?.role !== 'admin') {
    return <PageShell title="Rooms"><div className="ci-error">Admin access required</div></PageShell>;
  }


  return (
    <PageShell title="Room Management" image="/images/executive-suite.jpg">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-body-md text-on-surface-muted">Manage rooms, types, pricing, and availability. {rooms.length} rooms in total.</p>
        <button className="ci-btn-sm" onClick={() => setShowForm(true)} disabled={showForm}>
          <span className="material-symbols-outlined">add</span>
          Add New Room
        </button>
      </div>

      {error && <div className="ci-error">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={showForm ? 'lg:col-span-8' : 'lg:col-span-12'}>
          {loading ? (
            <Loader />
          ) : rooms.length === 0 ? (
            <EmptyState>No rooms found. Create your first room!</EmptyState>
          ) : (
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${showForm ? '' : 'lg:grid-cols-3'} gap-6`}>
              {rooms.map((room) => (
                <article key={room._id || room.id} className="ci-card shadow-md overflow-hidden flex flex-col">
                  <div className="relative">
                    <img src={getRoomImage(room)} alt={`Room ${room.code}`} className="w-full h-44 object-cover" />
                    <span className="absolute top-3 left-3"><StatusChip status={room.status} /></span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-headline text-headline-md uppercase">{room.code}</h3>
                        <p className="text-body-sm text-on-surface-muted capitalize">{room.type} • Max {room.maxGuests} guests</p>
                      </div>
                      <span className="font-headline text-title-sm text-primary tabular-nums whitespace-nowrap">
                        {formatCurrency(room.pricePerNight)}<span className="text-body-sm text-on-surface-muted font-normal">/night</span>
                      </span>
                    </div>
                    {room.amenities?.length > 0 && <p className="text-body-sm text-on-surface-muted">{room.amenities.join(', ')}</p>}
                    <div className="flex gap-2 mt-auto pt-3 border-t border-outline">
                      <button className="ci-btn-sm flex-1" onClick={() => handleEdit(room)}>
                        <span className="material-symbols-outlined">edit</span>Edit
                      </button>
                      <button className="ci-btn-ghost flex-1" onClick={() => handleDelete(room._id || room.id)}>
                        <span className="material-symbols-outlined">delete</span>Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {showForm && (
          <aside className="lg:col-span-4 ci-card shadow-lg p-6 lg:sticky lg:top-6">
            <h2 className="font-headline text-headline-md mb-5">{editingRoom ? 'Edit Room' : 'Create New Room'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Room Code *">
                  <input type="text" name="code" value={formData.code} onChange={handleInputChange} required placeholder="e.g., 101" className="ci-input" />
                </FormField>
                <FormField label="Room Type *">
                  <select name="type" value={formData.type} onChange={handleInputChange} required className="ci-input">
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="suite">Suite</option>
                  </select>
                </FormField>
                <FormField label="Price / Night *">
                  <input type="number" name="pricePerNight" value={formData.pricePerNight} onChange={handleInputChange} required min="0" step="0.01" className="ci-input" />
                </FormField>
                <FormField label="Max Guests *">
                  <input type="number" name="maxGuests" value={formData.maxGuests} onChange={handleInputChange} required min="1" className="ci-input" />
                </FormField>
              </div>
              <FormField label="Free Amenities (comma-separated) *">
                <input type="text" name="amenities" value={formData.amenities} onChange={handleInputChange} placeholder="Breakfast, WiFi, TV, AC, Room Service" className="ci-input" />
                <span className="text-body-sm text-on-surface-muted">Included in the room price. Breakfast is included by default.</span>
              </FormField>
              <FormField label="Status *">
                <select name="status" value={formData.status} onChange={handleInputChange} required className="ci-input">
                  <option value="available">Available</option>
                  <option value="booked">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </FormField>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="ci-btn flex-1">{editingRoom ? 'Update Room' : 'Create Room'}</button>
                <button type="button" className="ci-btn-ghost" onClick={handleCancel}>Cancel</button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </PageShell>
  );
};

export default AdminRoomsPage;

