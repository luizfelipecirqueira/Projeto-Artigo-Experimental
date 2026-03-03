const { shareAll, withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

module.exports = withModuleFederationPlugin({
  name: 'shell',
  
  remotes: {
    "mfeAccounts": "http://localhost:5001/remoteEntry.js",
    "mfeTransactions": "http://localhost:5002/remoteEntry.js",
    "mfeReports": "http://localhost:5003/remoteEntry.js"
  },

  shared: {
    ...shareAll({ 
      singleton: true, 
      strictVersion: true, 
      requiredVersion: 'auto' 
    }),
  },
});
