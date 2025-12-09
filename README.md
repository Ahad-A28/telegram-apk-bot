# Telegram Multi-APK Bot

This project is a Telegram bot built with Node.js that allows users to purchase APK files through Razorpay. The bot provides a simple interface for users to view available products, make purchases, and receive their APK files along with usage guides.

## Features

- Display three available APK products and two "Coming Soon" items.
- Each product includes:
  - Unique product ID
  - Price in INR
  - Local APK file path
  - "How to use" guide text
- Users can select a product to view details and initiate a purchase.
- Integration with Razorpay for secure payment processing.
- Automatic delivery of purchased APK files and usage guides upon payment confirmation.

## Project Structure

```
telegram-apk-bot
├── src
│   ├── bot.js               # Initializes the Telegram bot and sets up commands
│   ├── server.js            # Creates an Express server for Razorpay webhooks
│   ├── config
│   │   └── products.js      # Exports the PRODUCTS object with APK details
│   ├── handlers
│   │   ├── start.js         # Handles the /start command
│   │   ├── product.js       # Handles product selection and details
│   │   └── payment.js       # Processes payment confirmations
│   ├── services
│   │   └── razorpay.js      # Interacts with the Razorpay API
│   └── utils
│       └── helpers.js       # Utility functions for various tasks
├── apks
│   └── .gitkeep             # Keeps the apks directory in version control
├── .env.example              # Example environment variables
├── .gitignore                # Specifies files to ignore in Git
├── package.json              # npm configuration file
└── README.md                 # Project documentation
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd telegram-apk-bot
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file based on the `.env.example` file and fill in the required environment variables.

## Usage

1. Start the bot:
   ```
   node src/bot.js
   ```

2. Start the server for Razorpay webhooks:
   ```
   node src/server.js
   ```

3. Interact with the bot on Telegram by sending the `/start` command.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.