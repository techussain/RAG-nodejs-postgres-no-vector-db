const aiServiceFactory = require('./AIServiceFactory');
const models = require('../../models');

class RAGService {
  constructor() {
    this.aiService = aiServiceFactory.getService();
  }

  // Parse natural language query and determine intent
  parseQuery(query) {
    const lowerQuery = query.toLowerCase();

    // Common user names to look for
    const userNames = ['alice', 'john', 'bob', 'charlie', 'jane'];
    
    // Common product keywords
    const productKeywords = ['laptop', 'phone', 'smartphone', 'tablet', 'headphones', 'monitor', 
                             'keyboard', 'mouse', 'drive', 'card', 'supply', 'speaker', 'watch', 
                             'microphone', 'router', 'printer', 'webcam', 'earbuds', 'ssd', 'usb',
                             'graphics', 'power', 'external', 'flash', 'hard'];
    
    // Product keywords for stopping user name extraction
    const productStopWords = 'product|monitor|laptop|phone|tablet|keyboard|mouse|printer|webcam|headphones|speaker|watch|router|microphone|drive|card|supply|earbuds|ssd|usb|graphics|power|flash|hard';

    // Extract user name from query (more flexible patterns)
    const extractUserName = (text) => {
      // Pattern 1: "of Alice Williams", "by John Doe", "for Bob Johnson"
      let match = text.match(new RegExp(`(?:of|by|for|from)\\s+([A-Za-z]+(?:\\s+[A-Za-z]+)?)(?:\\s+(?:${productStopWords})|'s|s'|\\s|$)`, 'i'));
      if (match) return match[1].trim();

      // Pattern 2: "Alice Williams's", "Alice's"
      match = text.match(/([A-Za-z]+(?:\s+[A-Za-z]+)?)(?:'s|s')/i);
      if (match) return match[1].trim();

      // Pattern 3: Direct name mention - find first name and try to get full name
      for (const name of userNames) {
        const regex = new RegExp(`\\b(${name}(?:\\s+[A-Za-z]+)?)\\b`, 'i');
        const fullNameMatch = text.match(regex);
        if (fullNameMatch) {
          const extractedName = fullNameMatch[1].trim();
          // Check if the next word after the extracted name is a product keyword
          // If so, don't include it in the name
          const nameEndIndex = text.toLowerCase().indexOf(extractedName.toLowerCase()) + extractedName.length;
          const remainingText = text.substring(nameEndIndex).trim();
          // Check if remaining text starts with a product keyword
          const startsWithProduct = productKeywords.some(keyword => 
            remainingText.toLowerCase().startsWith(keyword)
          );
          if (startsWithProduct) {
            // Return just the first name or up to before the product keyword
            const parts = extractedName.split(' ');
            // Check if last word is a product keyword
            if (parts.length > 1 && productKeywords.some(k => parts[parts.length - 1].toLowerCase() === k)) {
              return parts.slice(0, -1).join(' ');
            }
          }
          return extractedName;
        }
      }
      
      return null;
    };

    // Extract product name from query
    const extractProductName = (text) => {
      // Check for specific product keywords
      for (const keyword of productKeywords) {
        if (text.toLowerCase().includes(keyword)) {
          // Try to get the exact keyword or with common modifiers
          // Match patterns like "Gaming Laptop", "Wireless Mouse", or just "Monitor"
          const productMatch = text.match(new RegExp(`\\b(gaming|wireless|mechanical|external|usb|smart|bluetooth|graphics|power|ssd)?\\s*${keyword}\\s*(drive|card|supply)?\\b`, 'i'));
          if (productMatch) {
            return productMatch[0].trim();
          }
          // Fallback to just the keyword
          return keyword;
        }
      }
      
      return null;
    };

    // Check for user listing queries
    if ((lowerQuery.includes('all') || lowerQuery.includes('list')) && 
        (lowerQuery.includes('user') || lowerQuery.includes('users'))) {
      return { type: 'users', action: 'list_all' };
    }

    // Extract both user and product names first
    const extractedUserName = extractUserName(query);
    const extractedProductName = extractProductName(query);

    // Check for product ownership queries
    if ((lowerQuery.includes('who') || lowerQuery.includes('whose')) &&
        (lowerQuery.includes('owns') || lowerQuery.includes('owner') || lowerQuery.includes('sell'))) {
      if (extractedProductName) {
        return { type: 'relationships', action: 'product_owner', productName: extractedProductName };
      }
    }

    // Check for queries about specific user's products AND specific product (most specific)
    if (extractedUserName && extractedProductName) {
      // Query mentions both user and product - treat as product search by user
      return { 
        type: 'products', 
        action: 'find_by_user_and_product', 
        userName: extractedUserName,
        productName: extractedProductName
      };
    }

    // Check for specific user query (only user, no product)
    if (extractedUserName && (lowerQuery.includes('user') || 
        lowerQuery.includes('who is') || lowerQuery.includes('about') ||
        lowerQuery.includes('tell me') || lowerQuery.includes('info'))) {
      return { type: 'users', action: 'find_by_name', name: extractedUserName };
    }

    // Check for product queries by user
    if (extractedUserName && (lowerQuery.includes('product') || lowerQuery.includes('items') || 
        lowerQuery.includes('sell') || lowerQuery.includes('have') || lowerQuery.includes('show'))) {
      return { type: 'products', action: 'list_by_user', userName: extractedUserName };
    }

    // Check for specific product query
    if (extractedProductName && (lowerQuery.includes('detail') || lowerQuery.includes('info') || 
        lowerQuery.includes('about') || lowerQuery.includes('show') || lowerQuery.includes('tell me') ||
        lowerQuery.includes('find') || lowerQuery.includes('get'))) {
      return { type: 'products', action: 'find_by_name', productName: extractedProductName };
    }

    // Check for all products query
    if ((lowerQuery.includes('all') || lowerQuery.includes('list')) && 
        (lowerQuery.includes('product') || lowerQuery.includes('products') || lowerQuery.includes('items'))) {
      return { type: 'products', action: 'list_all' };
    }

    return { type: 'unknown', action: 'unknown' };
  }

  // Execute database queries based on parsed intent
  async executeQuery(parsedQuery) {
    const { User, Product } = models;

    switch (parsedQuery.type) {
      case 'users':
        switch (parsedQuery.action) {
          case 'list_all':
            return await User.findAll({
              include: [{
                model: Product,
                as: 'products',
                attributes: ['id', 'name', 'price', 'stock']
              }]
            });

          case 'find_by_name':
            return await User.findAll({
              where: {
                name: {
                  [require('sequelize').Op.iLike]: `%${parsedQuery.name}%`
                }
              },
              include: [{
                model: Product,
                as: 'products',
                attributes: ['id', 'name', 'price', 'stock']
              }]
            });

          default:
            return [];
        }

      case 'products':
        switch (parsedQuery.action) {
          case 'list_all':
            return await Product.findAll({
              include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email']
              }]
            });

          case 'list_by_user':
            // First find the user
            const user = await User.findOne({
              where: {
                name: {
                  [require('sequelize').Op.iLike]: `%${parsedQuery.userName}%`
                }
              }
            });

            if (!user) {
              return { error: `User "${parsedQuery.userName}" not found` };
            }

            return await Product.findAll({
              where: { userId: user.id },
              include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email']
              }]
            });

          case 'find_by_name':
            return await Product.findAll({
              where: {
                name: {
                  [require('sequelize').Op.iLike]: `%${parsedQuery.productName}%`
                }
              },
              include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email']
              }]
            });

          case 'find_by_user_and_product':
            // Find the user first
            const userForProduct = await User.findOne({
              where: {
                name: {
                  [require('sequelize').Op.iLike]: `%${parsedQuery.userName}%`
                }
              }
            });

            if (!userForProduct) {
              return { error: `User "${parsedQuery.userName}" not found` };
            }

            // Find the product for that user
            return await Product.findAll({
              where: {
                userId: userForProduct.id,
                name: {
                  [require('sequelize').Op.iLike]: `%${parsedQuery.productName}%`
                }
              },
              include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email']
              }]
            });

          default:
            return [];
        }

      case 'relationships':
        switch (parsedQuery.action) {
          case 'product_owner':
            const product = await Product.findOne({
              where: {
                name: {
                  [require('sequelize').Op.iLike]: `%${parsedQuery.productName}%`
                }
              },
              include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email']
              }]
            });

            return product || { error: `Product "${parsedQuery.productName}" not found` };

          default:
            return { error: 'Unknown relationship query' };
        }

      default:
        return { error: 'Unable to understand the query. Please try rephrasing.' };
    }
  }

  // Format query results using AI
  async formatResponse(query, data, parsedQuery) {
    if (data.error) {
      return `I apologize, but ${data.error}. Could you please check the spelling or try a different query?`;
    }

    let contextPrompt = '';

    switch (parsedQuery.type) {
      case 'users':
        if (parsedQuery.action === 'list_all') {
          contextPrompt = `Here are all the users in our system with their products:\n\n${JSON.stringify(data, null, 2)}\n\nPlease provide a natural, conversational summary of all users and their products.`;
        } else if (parsedQuery.action === 'find_by_name') {
          contextPrompt = `Found user(s) matching "${parsedQuery.name}":\n\n${JSON.stringify(data, null, 2)}\n\nPlease provide a natural summary of this user and their products.`;
        }
        break;

      case 'products':
        if (parsedQuery.action === 'list_all') {
          contextPrompt = `Here are all products in our system:\n\n${JSON.stringify(data, null, 2)}\n\nPlease provide a natural, conversational summary of all products and their owners.`;
        } else if (parsedQuery.action === 'list_by_user') {
          contextPrompt = `Here are the products for user "${parsedQuery.userName}":\n\n${JSON.stringify(data, null, 2)}\n\nPlease provide a natural summary of this user's products.`;
        } else if (parsedQuery.action === 'find_by_name') {
          contextPrompt = `Found product(s) matching "${parsedQuery.productName}":\n\n${JSON.stringify(data, null, 2)}\n\nPlease provide a natural summary of these products.`;
        } else if (parsedQuery.action === 'find_by_user_and_product') {
          contextPrompt = `Found product(s) matching "${parsedQuery.productName}" for user "${parsedQuery.userName}":\n\n${JSON.stringify(data, null, 2)}\n\nPlease provide a detailed summary of this specific product including its owner information, price, and stock.`;
        }
        break;

      case 'relationships':
        if (parsedQuery.action === 'product_owner') {
          contextPrompt = `Product ownership information:\n\n${JSON.stringify(data, null, 2)}\n\nPlease explain who owns this product in a natural way.`;
        }
        break;

      default:
        contextPrompt = `Query results:\n\n${JSON.stringify(data, null, 2)}\n\nPlease provide a natural language summary of this data.`;
    }

    const aiPrompt = `You are a helpful assistant that provides natural, conversational responses about our e-commerce system. The user asked: "${query}"

${contextPrompt}

IMPORTANT: Respond with HTML formatting for proper display. Use these HTML tags:
- <p> for paragraphs
- <br> for line breaks
- <ul> and <li> for bullet point lists
- <strong> or <b> for emphasis
- <em> or <i> for italics

Format the response as clean HTML that will display properly in a web interface.

Example format:
<p>Hi there! I'd be happy to help you with that.</p>

<p>Alice Williams currently has 3 products listed for sale:</p>

<ul>
<li><strong>Monitor</strong>: $349.99 (Stock: 12)</li>
<li><strong>Webcam</strong>: $89.99 (Stock: 35)</li>
<li><strong>Printer</strong>: $249.99 (Stock: 14)</li>
</ul>

<p>Would you like to see more details about any of these products?</p>

Keep the response conversational but properly formatted with HTML tags.`;

    try {
      const aiResponse = await this.aiService.generateText(aiPrompt, {
        maxTokens: 500,
        temperature: 0.7
      });

      return aiResponse.text;
    } catch (error) {
      console.error('AI formatting error:', error);
      // Fallback to basic formatting if AI fails
      return this.fallbackFormat(data, parsedQuery);
    }
  }

  // Fallback formatting if AI service fails
  fallbackFormat(data, parsedQuery) {
    switch (parsedQuery.type) {
      case 'users':
        if (Array.isArray(data) && data.length > 0) {
          let response = `📋 **Found ${data.length} user(s):**\n\n`;
          data.forEach(user => {
            response += `👤 **${user.name}** (${user.email})\n`;
            response += `   📦 Products: ${user.products?.length || 0}\n`;
            if (user.products && user.products.length > 0) {
              user.products.forEach(product => {
                response += `   • ${product.name}: $${product.price} (Stock: ${product.stock})\n`;
              });
            }
            response += '\n';
          });
          return response.trim();
        }
        break;

      case 'products':
        if (Array.isArray(data) && data.length > 0) {
          let response = `📦 **Found ${data.length} product(s):**\n\n`;
          data.forEach(product => {
            response += `• **${product.name}**: $${product.price} (Stock: ${product.stock})\n`;
            response += `  👤 Owner: ${product.user?.name || 'Unknown'} (${product.user?.email || 'N/A'})\n\n`;
          });
          return response.trim();
        }
        break;

      case 'relationships':
        if (data.user) {
          return `🔍 **${data.name}** is owned by **${data.user.name}** (${data.user.email})`;
        }
        break;
    }

    return 'I found some data, but couldn\'t format it properly. Please try again.';
  }

  // Main RAG method
  async processQuery(query) {
    try {
      // Parse the natural language query
      const parsedQuery = this.parseQuery(query);

      if (parsedQuery.type === 'unknown') {
        return 'I\'m sorry, I couldn\'t understand your query. Please try asking about users, products, or product ownership. For example: "Show me all products of Alice Williams" or "Who owns the laptop?"';
      }

      // Execute the database query
      const data = await this.executeQuery(parsedQuery);

      // Format the response using AI
      const formattedResponse = await this.formatResponse(query, data, parsedQuery);

      return formattedResponse;
    } catch (error) {
      console.error('RAG processing error:', error);
      return 'I apologize, but I encountered an error while processing your query. Please try again.';
    }
  }
}

module.exports = RAGService;