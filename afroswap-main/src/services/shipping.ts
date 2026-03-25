import axios from 'axios';

// Shipping carrier types
export type ShippingCarrier = 'dhl' | 'fedex' | 'ups' | 'ghana-post' | 'local-courier';

export interface ShippingRate {
  carrier: ShippingCarrier;
  service: string;
  price: number;
  currency: string;
  estimatedDays: number;
  tracking: boolean;
  insurance: boolean;
}

export interface Address {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone?: string;
}

export interface TrackingEvent {
  timestamp: number;
  status: string;
  location: string;
  description: string;
  carrier: ShippingCarrier;
}

export interface ShippingLabel {
  id: string;
  trackingNumber: string;
  carrier: ShippingCarrier;
  labelUrl: string;
  cost: number;
  currency: string;
}

export interface TrackingInfo {
  trackingNumber: string;
  carrier: ShippingCarrier;
  status: 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'exception';
  estimatedDelivery?: number;
  events: TrackingEvent[];
  currentLocation?: string;
}

class ShippingService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.VITE_SHIPPING_API_KEY || '';
    this.baseUrl = process.env.VITE_SHIPPING_API_URL || 'https://api.afroswap.com/shipping';
  }

  // Get shipping rates between two addresses
  async getShippingRates(
    fromAddress: Address,
    toAddress: Address,
    packageDetails: {
      weight: number; // in kg
      dimensions: { length: number; width: number; height: number }; // in cm
      value: number; // for insurance
    }
  ): Promise<ShippingRate[]> {
    try {
      const response = await axios.post(`${this.baseUrl}/rates`, {
        from: fromAddress,
        to: toAddress,
        package: packageDetails,
      }, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` }
      });

      return response.data.rates || this.getMockRates(fromAddress, toAddress);
    } catch (error) {
      console.error('Error fetching shipping rates:', error);
      return this.getMockRates(fromAddress, toAddress);
    }
  }

  // Create shipping label
  async createShippingLabel(
    orderId: string,
    fromAddress: Address,
    toAddress: Address,
    carrier: ShippingCarrier,
    service: string,
    packageDetails: any
  ): Promise<ShippingLabel> {
    try {
      const response = await axios.post(`${this.baseUrl}/labels`, {
        orderId,
        from: fromAddress,
        to: toAddress,
        carrier,
        service,
        package: packageDetails,
      }, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` }
      });

      return response.data.label;
    } catch (error) {
      console.error('Error creating shipping label:', error);
      
      // Mock label for development
      return {
        id: `lbl_${orderId}`,
        trackingNumber: `AS${Date.now().toString().slice(-8)}`,
        carrier,
        labelUrl: `https://api.afroswap.com/labels/${orderId}.pdf`,
        cost: 25.00,
        currency: 'USD',
      };
    }
  }

  // Track package
  async trackPackage(trackingNumber: string, carrier: ShippingCarrier): Promise<TrackingInfo> {
    try {
      const response = await axios.get(`${this.baseUrl}/track`, {
        params: { tracking: trackingNumber, carrier },
        headers: { 'Authorization': `Bearer ${this.apiKey}` }
      });

      return response.data.tracking;
    } catch (error) {
      console.error('Error tracking package:', error);
      return this.getMockTracking(trackingNumber, carrier);
    }
  }

  // Get delivery confirmation
  async getDeliveryConfirmation(trackingNumber: string): Promise<{
    delivered: boolean;
    deliveryDate?: number;
    recipient?: string;
    signature?: string;
  }> {
    try {
      const response = await axios.get(`${this.baseUrl}/delivery/${trackingNumber}`, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error getting delivery confirmation:', error);
      return { delivered: false };
    }
  }

  // Schedule pickup for large items
  async schedulePickup(
    address: Address,
    packageDetails: any,
    preferredDate: number
  ): Promise<{ pickupId: string; scheduledDate: number; instructions: string }> {
    try {
      const response = await axios.post(`${this.baseUrl}/pickup`, {
        address,
        package: packageDetails,
        preferredDate,
      }, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` }
      });

      return response.data;
    } catch (error) {
      console.error('Error scheduling pickup:', error);
      throw new Error('Failed to schedule pickup');
    }
  }

  // Mock data for development
  private getMockRates(fromAddress: Address, toAddress: Address): ShippingRate[] {
    const isInternational = fromAddress.country !== toAddress.country;
    const isLocal = fromAddress.city === toAddress.city;

    const rates: ShippingRate[] = [];

    if (isLocal) {
      rates.push({
        carrier: 'local-courier',
        service: 'Same Day Delivery',
        price: 15,
        currency: 'USD',
        estimatedDays: 0,
        tracking: true,
        insurance: false,
      });
    }

    rates.push(
      {
        carrier: 'ghana-post',
        service: 'Standard',
        price: isInternational ? 45 : 12,
        currency: 'USD',
        estimatedDays: isInternational ? 14 : 5,
        tracking: true,
        insurance: false,
      },
      {
        carrier: 'dhl',
        service: 'Express',
        price: isInternational ? 85 : 35,
        currency: 'USD',
        estimatedDays: isInternational ? 3 : 1,
        tracking: true,
        insurance: true,
      },
      {
        carrier: 'fedex',
        service: 'International Priority',
        price: isInternational ? 95 : 40,
        currency: 'USD',
        estimatedDays: isInternational ? 2 : 1,
        tracking: true,
        insurance: true,
      }
    );

    return rates;
  }

  private getMockTracking(trackingNumber: string, carrier: ShippingCarrier): TrackingInfo {
    const now = Date.now();
    const events: TrackingEvent[] = [
      {
        timestamp: now - 86400000 * 3, // 3 days ago
        status: 'Label Created',
        location: 'Accra, Ghana',
        description: 'Shipping label created and ready for pickup',
        carrier,
      },
      {
        timestamp: now - 86400000 * 2, // 2 days ago
        status: 'Picked Up',
        location: 'Accra Sorting Facility',
        description: 'Package picked up and processed',
        carrier,
      },
      {
        timestamp: now - 86400000, // 1 day ago
        status: 'In Transit',
        location: 'Kotoka International Airport',
        description: 'Package in transit to destination',
        carrier,
      },
      {
        timestamp: now - 3600000 * 4, // 4 hours ago
        status: 'Out for Delivery',
        location: 'Kumasi Delivery Center',
        description: 'Package out for delivery',
        carrier,
      },
    ];

    return {
      trackingNumber,
      carrier,
      status: 'out_for_delivery',
      estimatedDelivery: now + 3600000 * 4, // 4 hours from now
      events,
      currentLocation: 'Kumasi, Ghana',
    };
  }
}

// Address validation service
export class AddressValidator {
  static async validateAddress(address: Address): Promise<{
    valid: boolean;
    suggestions?: Address[];
    errors?: string[];
  }> {
    // Mock validation - in production, integrate with postal services
    const errors: string[] = [];

    if (!address.line1) errors.push('Street address is required');
    if (!address.city) errors.push('City is required');
    if (!address.postalCode) errors.push('Postal code is required');
    if (!address.country) errors.push('Country is required');

    // Ghana postal code validation
    if (address.country === 'Ghana' && address.postalCode) {
      const ghanaPostalPattern = /^[A-Z]{2}[0-9]{4}[0-9]{4}$/;
      if (!ghanaPostalPattern.test(address.postalCode)) {
        errors.push('Invalid Ghana postal code format');
      }
    }

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    };
  }

  static async geocodeAddress(address: Address): Promise<{
    latitude: number;
    longitude: number;
    formatted: string;
  } | null> {
    // Mock geocoding - integrate with mapping service
    return {
      latitude: 5.6037,
      longitude: -0.1870,
      formatted: `${address.line1}, ${address.city}, ${address.country}`,
    };
  }
}

export const shippingService = new ShippingService();