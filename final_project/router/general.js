const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


// ----------- REGISTER USER -------------
public_users.post("/register", (req, res) => {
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

// ----------- GET ALL BOOKS -------------
public_users.get('/', function (req, res) {
    new Promise((resolve, reject) => {
        resolve(books); // simulate async fetch
      })
        .then((bookList) => {
          return res.status(200).send(JSON.stringify(bookList, null, 4));
        })
        .catch((err) => {
          return res.status(500).json({ message: "Error fetching book list" });
        });
});

// ----------- GET BOOK BY ISBN -------------

// public_users.get('/isbn/:isbn', function (req, res) {
//   const isbn = req.params.isbn;  // 1. Retrieve ISBN from request parameters

// 2. Check if the book exists  
//   if (books[isbn]) {
//       // 3. Return book details neatly using JSON.stringify
//       return res.status(200).send(JSON.stringify(books[isbn], null, 4));
//     } else {
//       return res.status(404).json({ message: "Book not found" });
//     };
public_users.get("/isbn/:isbn", (req, res) => {
    const isbn = req.params.isbn;
  
    new Promise((resolve, reject) => {
      if (books[isbn]) {
        resolve(books[isbn]);
      } else {
        reject("Book not found");
      }
    })
      .then((book) => {
        return res.status(200).send(JSON.stringify(book, null, 4));
      })
      .catch((err) => {
        return res.status(404).json({ message: err });
      });
});

// ----------- GET BOOKS BY AUTHOR -------------
// public_users.get('/author/:author', function (req, res) {
//   const author = req.params.author.toLowerCase(); // 1. Get author from request params 
//   const keys = Object.keys(books); // 2. Get all keys from books object
//   let results = [];

// // 3. Iterate through books and check for author match
//   keys.forEach((key) => {
//     if (books[key].author.toLowerCase() === author) {
//       results.push(books[key]);
//     }

 // Get book details based on Author with Promises
public_users.get("/author/:author", (req, res) => {
    const author = req.params.author;
  
    new Promise((resolve, reject) => {
      let matchingBooks = [];
  
      Object.keys(books).forEach((key) => {
        if (books[key].author.toLowerCase() === author.toLowerCase()) {
          matchingBooks.push(books[key]);
        }
      });
  
      if (matchingBooks.length > 0) {
        resolve(matchingBooks);
      } else {
        reject("No books found for this author");
      }
    })
      .then((booksByAuthor) => {
        return res.status(200).send(JSON.stringify(booksByAuthor, null, 4));
      })
      .catch((err) => {
        return res.status(404).json({ message: err });
      });
});

// ----------- GET BOOK REVIEWS -------------
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  } else {
    return res.status(404).json({ message: "Book not found" });
  };
});

// Get book details based on title
// public_users.get('/title/:title', function (req, res) {
//     const title = req.params.title.toLowerCase(); // 1. Get title from request params
//     const keys = Object.keys(books);              // 2. Get all book IDs
//     let results = [];
  
//     // 3. Iterate through books and check for title match
//     keys.forEach((key) => {
//       if (books[key].title.toLowerCase() === title) {
//         results.push({ isbn: key, ...books[key] }); // include ISBN in result
//       }
//     });
  
//     // 4. Return response
//     if (results.length > 0) {
//       return res.status(200).send(JSON.stringify(results, null, 4));
//     } else {
//       return res.status(404).json({ message: "No books found with this title" });
//     }
// Get book details based on Title with async/await
public_users.get("/async/title/:title", async (req, res) => {
    const title = req.params.title;
  
    const getBooksByTitle = (title) => {
      return new Promise((resolve, reject) => {
        let matchingBooks = [];
  
        Object.keys(books).forEach((key) => {
          if (books[key].title.toLowerCase() === title.toLowerCase()) {
            matchingBooks.push(books[key]);
          }
        });
  
        if (matchingBooks.length > 0) {
          resolve(matchingBooks);
        } else {
          reject("No books found with this title");
        }
      });
    };
  
    try {
      const booksByTitle = await getBooksByTitle(title);
      return res.status(200).send(JSON.stringify(booksByTitle, null, 4));
    } catch (err) {
      return res.status(404).json({ message: err });
    }
  });

module.exports.general = public_users;
