// Simple unit tests without requiring MongoDB connection
const request = require('supertest');

describe('Basic Server Tests', () => {
  it('should have Node.js environment available', () => {
    expect(process.version).toBeDefined();
    expect(process.env.NODE_ENV).toBeDefined();
  });

  it('should be able to require express', () => {
    const express = require('express');
    expect(typeof express).toBe('function');
  });

  it('should be able to require mongoose', () => {
    const mongoose = require('mongoose');
    expect(typeof mongoose.connect).toBe('function');
  });
});

describe('Model Validation Tests', () => {
  const Customer = require('../models/customer');
  
  it('should validate customer model structure', () => {
    expect(Customer.schema).toBeDefined();
    expect(Customer.schema.paths).toHaveProperty('name');
    expect(Customer.schema.paths).toHaveProperty('email');
  });
});

describe('Configuration Tests', () => {
  it('should have required environment variables defined in package.json', () => {
    const packageJson = require('../../package.json');
    expect(packageJson.dependencies).toHaveProperty('express');
    expect(packageJson.dependencies).toHaveProperty('mongoose');
    expect(packageJson.dependencies).toHaveProperty('cors');
  });
});