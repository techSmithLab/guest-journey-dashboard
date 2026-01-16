'use client'

import React, { useState } from 'react'
import { Search, Filter } from 'lucide-react'
import { Guest } from '@/types'
import { formatDate } from '@/lib/utils'

interface SidebarProps {
  guests: Guest[]
  selectedGuest?: Guest
  onGuestSelect: (guest: Guest) => void
}

export function Sidebar({ guests, selectedGuest, onGuestSelect }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredGuests = guests.filter(guest => {
    const matchesSearch = guest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         guest.roomNumber.includes(searchQuery) ||
                         guest.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || guest.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: Guest['status']) => {
    switch (status) {
      case 'checked-in':
        return 'bg-green-100 text-green-800'
      case 'upcoming':
        return 'bg-blue-100 text-blue-800'
      case 'checked-out':
        return 'bg-gray-100 text-gray-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Guests</h2>

        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search guests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="checked-in">Checked In</option>
              <option value="upcoming">Upcoming</option>
              <option value="checked-out">Checked Out</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          {filteredGuests.map((guest) => (
            <div
              key={guest.id}
              onClick={() => onGuestSelect(guest)}
              className={`p-3 rounded-lg cursor-pointer transition-colors mb-2 ${
                selectedGuest?.id === guest.id
                  ? 'bg-blue-50 border-l-4 border-blue-500'
                  : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">
                    {guest.name}
                  </h3>
                  <p className="text-sm text-gray-600 truncate">
                    Room {guest.roomNumber}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(guest.checkIn)} - {formatDate(guest.checkOut)}
                  </p>
                </div>

                <div className="flex flex-col items-end space-y-1">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(guest.status)}`}>
                    {guest.status.replace('-', ' ')}
                  </span>

                  <div className="flex items-center space-x-1">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <div
                          key={star}
                          className={`w-3 h-3 ${
                            star <= Math.round(guest.satisfactionScore)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        >
                        </div>
                      ))}
                    </div>
                    <span className="text-xs text-gray-500">
                      {guest.satisfactionScore.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
