const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");

const regd_users = express.Router();

let users = [];

// --------- CHECK IF USERNAME EXISTS ----------
const isValid = (username) => {
  return users.filter(user => user.username === username).length > 0;
};

// --------- AUTHENTICATE USER ----------
const authenticatedUser = (username, password) => {
  // Check if username and password match in users array
  let validUser = users.find(user => user.username === username && user.password === password);
  return validUser !== undefined;
};

// --------- LOGIN ROUTE ----------
regd_users.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Error logging in: Username and password are required" });
  }

  if (authenticatedUser(username, password)) {
    let accessToken = jwt.sign(
      { username: username },
      "access",   // secret key (keep it safe in env variables in real projects)
      { expiresIn: "1h" }
    );

    req.session.authorization = {
      accessToken,
      username
    };

    return res.status(200).json({ message: "User successfully logged in", token: accessToken });
  } else {
    return res.status(401).json({ message: "Invalid login credentials" });
  }
});

// --------- ADD OR UPDATE REVIEW ----------
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.body.review;
  const username = req.session.authorization.username;

  if (!books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }

  if (!review) {
    return res.status(400).json({ message: "Review text is required" });
  }

  // Add or update review by this user
  books[isbn].reviews[username] = review;

  return res.status(200).json({ 
    message: "Review successfully added/updated",
    reviews: books[isbn].reviews
  });
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization?.username;
  
    if (!username) {
      return res.status(401).json({ message: "You must be logged in to delete a review" });
    }
  
    if (!books[isbn]) {
      return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    }
  
    if (!books[isbn].reviews[username]) {
      return res.status(404).json({ message: "No review found for this user to delete" });
    }
  
    // Delete only the logged-in user’s review
    delete books[isbn].reviews[username];
  
    return res.status(200).json({
      message: "Review successfully deleted",
      reviews: books[isbn].reviews
    });
  });


module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
