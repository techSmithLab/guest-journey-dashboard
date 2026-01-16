import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clear existing data
  await prisma.aIInsight.deleteMany()
  await prisma.touchpoint.deleteMany()
  await prisma.guest.deleteMany()
  await prisma.aIResponse.deleteMany()

    const guests = await Promise.all([
    // Currently checked in guest with active complaint (lower satisfaction)
    prisma.guest.create({
      data: {
        name: 'Sarah Chen',
        email: 'sarah.chen@email.com',
        phone: '+1-555-0123',
        checkIn: new Date('2024-09-17T15:00:00Z'),
        checkOut: new Date('2024-09-21T11:00:00Z'),
        roomNumber: '412',
        bookingReference: 'HTL-2024-001',
        totalSpend: 1250.00,
        satisfactionScore: 3.2, // Lower due to noise complaint
        status: 'CHECKED_IN'
      }
    }),
    // Currently checked in guest with positive experience
    prisma.guest.create({
      data: {
        name: 'Michael Rodriguez',
        email: 'michael.r@email.com',
        phone: '+1-555-0456',
        checkIn: new Date('2024-09-16T14:00:00Z'),
        checkOut: new Date('2024-09-20T12:00:00Z'),
        roomNumber: '308',
        bookingReference: 'HTL-2024-002',
        totalSpend: 890.00,
        satisfactionScore: 4.8,
        status: 'CHECKED_IN'
      }
    }),
    // Upcoming guest (future check-in, no satisfaction score yet)
    prisma.guest.create({
      data: {
        name: 'Emily Johnson',
        email: 'emily.johnson@email.com',
        phone: '+1-555-0789',
        checkIn: new Date('2024-09-22T16:00:00Z'),
        checkOut: new Date('2024-09-26T10:00:00Z'),
        roomNumber: '205',
        bookingReference: 'HTL-2024-003',
        totalSpend: 0.00, // No spend yet as not arrived
        satisfactionScore: 0, // No satisfaction score for upcoming guest
        status: 'UPCOMING'
      }
    }),
    // Checked out guest with complete journey and final satisfaction
    prisma.guest.create({
      data: {
        name: 'James Wilson',
        email: 'james.wilson@email.com',
        phone: '+1-555-0987',
        checkIn: new Date('2024-09-10T14:00:00Z'),
        checkOut: new Date('2024-09-14T11:00:00Z'),
        roomNumber: '501',
        bookingReference: 'HTL-2024-004',
        totalSpend: 1850.00,
        satisfactionScore: 4.5, // Final satisfaction after completed stay
        status: 'CHECKED_OUT'
      }
    }),
    // Upcoming VIP guest (future check-in, no satisfaction score yet)
    prisma.guest.create({
      data: {
        name: 'Anna Kowalski',
        email: 'anna.kowalski@email.com',
        phone: '+1-555-0654',
        checkIn: new Date('2024-09-25T15:00:00Z'),
        checkOut: new Date('2024-09-29T12:00:00Z'),
        roomNumber: '612',
        bookingReference: 'HTL-2024-005',
        totalSpend: 0.00, // No spend yet as not arrived
        satisfactionScore: 0, // No satisfaction score for upcoming guest
        status: 'UPCOMING'
      }
    })
  ])

  console.log(`✅ Created ${guests.length} guests`)

  // Create touchpoints for Sarah Chen (currently checked in, with complaint)
  const sarahTouchpoints = await Promise.all([
    prisma.touchpoint.create({
      data: {
        guestId: guests[0].id,
        timestamp: new Date('2024-09-15T10:30:00Z'),
        type: 'BOOKING',
        channel: 'WEBSITE',
        sentiment: 'POSITIVE',
        content: 'Initial booking confirmation for 4-night stay. Premium room with city view requested.',
        metadata: {
          room_type: 'Premium City View',
          rate: '$350/night',
          special_requests: 'Late check-in, high floor'
        }
      }
    }),
    prisma.touchpoint.create({
      data: {
        guestId: guests[0].id,
        timestamp: new Date('2024-09-17T15:30:00Z'),
        type: 'CHECK_IN',
        channel: 'IN_PERSON',
        sentiment: 'POSITIVE',
        content: 'Smooth check-in process. Guest expressed satisfaction with room upgrade.',
        staff: 'Jessica M.',
        metadata: {
          actual_room: '412',
          upgrade: 'Complimentary suite upgrade',
          check_in_time: '3:30 PM'
        }
      }
    }),
    prisma.touchpoint.create({
      data: {
        guestId: guests[0].id,
        timestamp: new Date('2024-09-17T20:15:00Z'),
        type: 'COMPLAINT',
        channel: 'WHATSAPP',
        sentiment: 'NEGATIVE',
        content: 'Guest reported noise from construction work outside the window. Requesting room change or noise resolution.',
        metadata: {
          issue_type: 'Noise complaint',
          severity: 'Medium',
          construction_hours: '7 AM - 6 PM'
        }
      }
    }),
    prisma.touchpoint.create({
      data: {
        guestId: guests[0].id,
        timestamp: new Date('2024-09-18T09:30:00Z'),
        type: 'ROOM_SERVICE',
        channel: 'PHONE',
        sentiment: 'NEUTRAL',
        content: 'Ordered breakfast room service. Special dietary requirements noted.',
        staff: 'Room Service',
        metadata: {
          order_total: '$45.00',
          dietary_notes: 'Gluten-free options',
          delivery_time: '30 minutes'
        }
      }
    })
  ])

  // Create touchpoints for Michael Rodriguez (currently checked in, positive experience)
  const michaelTouchpoints = await Promise.all([
    prisma.touchpoint.create({
      data: {
        guestId: guests[1].id,
        timestamp: new Date('2024-09-14T13:00:00Z'),
        type: 'BOOKING',
        channel: 'PHONE',
        sentiment: 'POSITIVE',
        content: 'Called to make reservation for business trip. Requested executive lounge access.',
        staff: 'David L.',
        metadata: {
          booking_source: 'Direct call',
          corporate_rate: 'Applied'
        }
      }
    }),
    prisma.touchpoint.create({
      data: {
        guestId: guests[1].id,
        timestamp: new Date('2024-09-16T14:15:00Z'),
        type: 'CHECK_IN',
        channel: 'IN_PERSON',
        sentiment: 'POSITIVE',
        content: 'Express check-in completed. Guest pleased with room assignment and welcome amenities.',
        staff: 'Maria S.',
        metadata: {
          room: '308',
          welcome_amenity: 'Business traveler package'
        }
      }
    }),
    prisma.touchpoint.create({
      data: {
        guestId: guests[1].id,
        timestamp: new Date('2024-09-17T10:00:00Z'),
        type: 'COMPLIMENT',
        channel: 'EMAIL',
        sentiment: 'POSITIVE',
        content: 'Sent thank you email praising housekeeping team for exceptional room preparation and attention to detail.',
        metadata: {
          mentioned_staff: 'Housekeeping team',
          specific_praise: 'Room preparation, amenities'
        }
      }
    })
  ])

  // Create touchpoints for James Wilson (checked out guest - complete journey)
  const jamesTouchpoints = await Promise.all([
    prisma.touchpoint.create({
      data: {
        guestId: guests[3].id, // James Wilson
        timestamp: new Date('2024-09-05T11:00:00Z'),
        type: 'BOOKING',
        channel: 'EMAIL',
        sentiment: 'POSITIVE',
        content: 'Booked weekend getaway package via email inquiry.',
        metadata: {
          package_type: 'Weekend Getaway',
          rate: '$425/night'
        }
      }
    }),
    prisma.touchpoint.create({
      data: {
        guestId: guests[3].id,
        timestamp: new Date('2024-09-10T14:00:00Z'),
        type: 'CHECK_IN',
        channel: 'IN_PERSON',
        sentiment: 'POSITIVE',
        content: 'Welcomed guest for weekend stay. Provided local restaurant recommendations.',
        staff: 'Alex T.',
        metadata: {
          room: '501',
          amenities: 'Weekend package welcome gift'
        }
      }
    }),
    prisma.touchpoint.create({
      data: {
        guestId: guests[3].id,
        timestamp: new Date('2024-09-12T19:00:00Z'),
        type: 'DINING',
        channel: 'IN_PERSON',
        sentiment: 'POSITIVE',
        content: 'Enjoyed dinner at hotel restaurant. Complimented chef on seasonal menu.',
        staff: 'Restaurant Staff',
        metadata: {
          bill_total: '$180.00',
          dining_experience: 'Seasonal tasting menu'
        }
      }
    }),
    prisma.touchpoint.create({
      data: {
        guestId: guests[3].id,
        timestamp: new Date('2024-09-14T10:30:00Z'),
        type: 'CHECK_OUT',
        channel: 'IN_PERSON',
        sentiment: 'POSITIVE',
        content: 'Smooth checkout process. Guest expressed satisfaction and mentioned return visit plans.',
        staff: 'Jennifer K.',
        metadata: {
          checkout_time: '10:30 AM',
          return_interest: 'Holiday season booking'
        }
      }
    })
  ])

  console.log(`✅ Created ${sarahTouchpoints.length + michaelTouchpoints.length + jamesTouchpoints.length} touchpoints`)

  // Create AI insights (only for currently relevant guests)
  const insights = await Promise.all([
    // Sarah Chen (checked in, has complaint) - urgent alert
    prisma.aIInsight.create({
      data: {
        guestId: guests[0].id, // Sarah
        type: 'ALERT',
        priority: 'URGENT',
        title: 'Immediate Attention Required',
        description: 'Guest Sarah\'s sentiment dropped 40% after noise complaint. Risk of negative review.',
        confidence: 0.92,
        action: 'Contact guest within 15 minutes'
      }
    }),
    // Sarah Chen (checked in) - proactive recommendation
    prisma.aIInsight.create({
      data: {
        guestId: guests[0].id, // Sarah
        type: 'RECOMMENDATION',
        priority: 'HIGH',
        title: 'Offer Room Change + Compensation',
        description: 'Based on complaint patterns, offering room change with spa credit will likely restore satisfaction.',
        confidence: 0.85,
        action: 'Arrange quiet room + complimentary spa treatment'
      }
    }),
    // Michael Rodriguez (checked in) - upsell opportunity
    prisma.aIInsight.create({
      data: {
        guestId: guests[1].id, // Michael
        type: 'OPPORTUNITY',
        priority: 'MEDIUM',
        title: 'Business Services Upsell',
        description: 'Business traveler Michael shows high satisfaction. 78% success rate for executive lounge upgrade.',
        confidence: 0.78,
        action: 'Offer executive lounge access upgrade'
      }
    }),
    // Emily Johnson (upcoming) - predictive preparation
    prisma.aIInsight.create({
      data: {
        guestId: guests[2].id, // Emily
        type: 'PREDICTION',
        priority: 'MEDIUM',
        title: 'Pre-Arrival Preparation',
        description: 'Emily\'s profile suggests interest in local experiences. Prepare curated city guide.',
        confidence: 0.71,
        action: 'Prepare personalized city experience recommendations'
      }
    }),
    // Anna Kowalski (upcoming VIP) - preparation for high-value guest
    prisma.aIInsight.create({
      data: {
        guestId: guests[4].id, // Anna
        type: 'OPPORTUNITY',
        priority: 'HIGH',
        title: 'VIP Pre-Arrival Setup',
        description: 'High-value guest arriving soon. Historical data shows 89% satisfaction with personalized touches.',
        confidence: 0.89,
        action: 'Arrange VIP welcome package and concierge briefing'
      }
    })
  ])

  console.log(`✅ Created ${insights.length} AI insights`)

  // Create sample AI responses
  const responses = await Promise.all([
    prisma.aIResponse.create({
      data: {
        originalMessage: 'The noise from construction is really bothering me. Can you help?',
        suggestedResponses: [
          {
            content: 'I sincerely apologize for the construction noise disrupting your stay. Let me immediately arrange a room change to a quieter location, and I\'ll also ensure you receive a complimentary spa credit for the inconvenience.',
            tone: 'apologetic',
            confidence: 0.92,
            reasoning: 'Acknowledges issue, offers immediate solution and compensation'
          },
          {
            content: 'I understand how disruptive construction noise can be during your relaxation time. We have quieter rooms available on the garden side - would you like me to arrange an immediate move?',
            tone: 'professional',
            confidence: 0.87,
            reasoning: 'Professional tone with immediate solution focus'
          }
        ],
        context: 'Guest complaint about construction noise in premium room'
      }
    })
  ])

  console.log(`✅ Created ${responses.length} AI responses`)
  console.log('🎉 Database seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
