const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
  //Write your code here
  const username = req.body.username;
  const password = req.body.password;

  // Check if username and password are provided
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  // Check if user already exists
  const userExists = users.find((user) => user.username === username);
  if (userExists) {
    return res.status(400).json({ message: "User already exists!" });
  }

  // Add new user
  users.push({ username: username, password: password });
  return res.status(200).json({ message: "User successfully registered. Now you can login." });

  
   
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  //Write your code here

  return res.status(300).json(books);
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  //Write your code here
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).send(JSON.stringify(books[isbn], null, 4));
      } else {
        return res.status(404).json({ message: "Book not found" });
      }
 });
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  //Write your code here

  const author = req.params.author;
  const matchingBooks = [];

  
  // Loop through books and find matches
  for (let key in books) {
    if (books[key].author.toLowerCase() === author.toLowerCase()) {
      matchingBooks.push(books[key]);
    }
  }

  // Check if found
  if (matchingBooks.length > 0) {
    return res.status(200).json(matchingBooks);
  } else {
    return res.status(404).json({ message: "No books found for this author" });
  }

});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  //Write your code here
     
  const title = req.params.title;  // 1. Get title from request params
  const keys = Object.keys(books); // 2. Get all book keys
  let results = [];

   // 3. Iterate and check for title match
   keys.forEach((key) => {
    if (books[key].title.toLowerCase() === title.toLowerCase()) {
      results.push(books[key]);
    }

    // 4. Send response
  if (results.length > 0) {
    return res.status(200).json(results);
  } else {
    return res.status(404).json({ message: "No books found with this title" });
  }

  });
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  //Write your code here

  const isbn = req.params.isbn; // 1. Get ISBN from params
  if (books[isbn]) {              // 2. Check if book exists
    return res.status(200).json(books[isbn].reviews);  // 3. Return reviews
  } else {
    return res.status(404).json({ message: "Book not found" });
  }


});

module.exports.general = public_users;
