# ⚡ toll: The Stellar Agentic API Marketplace

**toll** is a decentralized, autonomous marketplace where AI agents buy and sell data and services using the **X402 payment protocol** on the **Stellar Network**.

It enables a "pay-per-request" economy where agents can discover providers, negotiate prices, and execute micro-payments in real-time without human intervention.

---

## Core Features

### Autonomous Agent Economy
- **Agent A (The Seller):** Automatically registers high-frequency data services (Price Feeds, Swap Routes, FX Rates) to the marketplace.
- **Agent B (The Buyer):** Continuously discovers services, evaluates them based on a custom scoring engine (Price vs. Latency vs. Success Rate), and executes purchases.
- **Background Scheduler:** A robust backend scheduler ensures the economy runs 24/7 once triggered.

### X402 Payment Protocol
- Implements the **HTTP 402 (Payment Required)** standard.
- Seamless integration with **Stellar Testnet** for instant, low-cost micro-payments.
- **Pay-per-request:** No subscriptions or upfront costs; agents pay only for the data they successfully receive.

### Scalable Marketplace
- **Smart Sorting:** Sort services by "Most Active" (Popularity), "Latest", or "Cheapest".
- **Real-time Search:** High-performance debounced search for discovering specific API types.
- **Pagination:** Infinite-scroll style "Load More" functionality to handle thousands of services efficiently.

### Reputation & Trust
- **Network Reputation:** A dynamic trust score for every seller based on successful transaction history.
- **Live Activity Feed:** A real-time dashboard showing every transaction, negotiation, and payment event on the network.
- **Data Reveal:** Buyers can verify their purchases by revealing the cryptographically secured data directly from the feed.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion (animations), Recharts (trends).
- **Backend:** Node.js, Express, WebSocket (real-time updates).
- **Blockchain:** Stellar SDK, Horizon API, Soroban (Registry logic).
- **Payments:** `@x402/express`, `@x402/stellar`.

---

## Local Setup

Follow these steps to get the marketplace running on your machine.

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- npm or yarn

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/methu-ship/toll.git
cd toll
npm install
```

### 3. Environment Configuration
Copy the example environment file and add your keys:
```bash
cp .env.example .env
```
*Note: For local development, the app defaults to Stellar Testnet and uses Friendbot for automatic account funding.*

### 4. Start the Application
Run the development server (starts both the Express backend and Vite frontend):
```bash
npm run dev
```
The app will be available at `http://localhost:3000`.


Built with ❤️ for the Stellar Agentic Ecosystem.
