import "./Rentals.css";
import { useState } from "react";

const initialRows = [
  ["RL001", "Digital Camera", "Mika Santos", "₱500/day", "Pending"],
  ["RL002", "Mountain Bike", "John Reyes", "₱350/day", "Approved"],
  ["RL003", "Camping Tent", "Aira Cruz", "₱250/day", "Pending"],
  ["RL004", "Laptop", "Mark Dela", "₱800/day", "Approved"],
  ["RL005", "Projector", "Nina Flores", "₱600/day", "Rejected"],
];

export default function Rentals() {
  const [rows, setRows] = useState(initialRows);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedListing, setSelectedListing] = useState(null);

  const [newListing, setNewListing] = useState({
    item: "",
    owner: "",
    price: "",
    status: "Pending",
  });

  const filteredRows = rows.filter((row) => {
    const matchesSearch = row
      .slice(0, 3)
      .some((value) =>
        value.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesStatus =
      statusFilter === "All statuses" || row[4] === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleAddListing = (e) => {
    e.preventDefault();

    const newRow = [
      `RL${String(Date.now()).slice(-6)}`,
      newListing.item.trim(),
      newListing.owner.trim(),
      newListing.price.trim(),
      newListing.status,
    ];

    setRows((prev) => [...prev, newRow]);

    setNewListing({
      item: "",
      owner: "",
      price: "",
      status: "Pending",
    });

    setShowAddForm(false);
  };
  const handleReview = (row) => {
  setSelectedListing(row);
};

const handleUpdateStatus = (newStatus) => {
  setRows((prev) =>
    prev.map((row) =>
      row[0] === selectedListing[0]
        ? [...row.slice(0, 4), newStatus]
        : row
    )
  );

  setSelectedListing(null);
};

  return (
    <section className="page">
      
      <div className="page-title">
        <div>
          <h1>Rental Listings</h1>
          <p>Review and manage items listed for rent.</p>
        </div>

        <button className="primary" onClick={() => setShowAddForm(true)}>
          + Add listing
        </button>
      </div>

      {showAddForm && (
  <div className="rentals-modal-overlay">
    <div className="rentals-form-panel">
          <h2>Add New Listing</h2>

          <form onSubmit={handleAddListing}>
            <label>Item Name</label>
            <input
              type="text"
              placeholder="Enter item name"
              value={newListing.item}
              onChange={(e) =>
                setNewListing({ ...newListing, item: e.target.value })
              }
              required
            />

            <label>Owner Name</label>
            <input
              type="text"
              placeholder="Enter owner name"
              value={newListing.owner}
              onChange={(e) =>
                setNewListing({ ...newListing, owner: e.target.value })
              }
              required
            />

            <label>Rental Price</label>
            <input
              type="text"
              placeholder="Example: ₱500/day"
              value={newListing.price}
              onChange={(e) =>
                setNewListing({ ...newListing, price: e.target.value })
              }
              required
            />

            <label>Status</label>
            <select
              value={newListing.status}
              onChange={(e) =>
                setNewListing({ ...newListing, status: e.target.value })
              }
            >
              <option>Pending</option>
              <option>Approved</option>
              <option>Rejected</option>
            </select>

            <div className="rentals-form-actions">
              <button type="submit" className="rentals-save-btn">
  Save Listing
</button>

              <button
  type="button"
  className="rentals-cancel-btn"
  onClick={() => setShowAddForm(false)}
>
  Cancel
</button>
            </div>
          </form>
        </div>
  </div>
)}
    {selectedListing && (
  <div className="rentals-modal-overlay">
    <div className="rentals-review-panel">
    <h2>Review Listing</h2>

    <p><strong>Listing ID:</strong> {selectedListing[0]}</p>
    <p><strong>Item:</strong> {selectedListing[1]}</p>
    <p><strong>Owner:</strong> {selectedListing[2]}</p>
    <p><strong>Rental Price:</strong> {selectedListing[3]}</p>
    <p><strong>Status:</strong> {selectedListing[4]}</p>

    <div className="rentals-review-actions">
      <button
  className="rentals-approve-btn"
  onClick={() => handleUpdateStatus("Approved")}
>
  Approve
</button>

      <button
  className="rentals-reject-btn"
  onClick={() => handleUpdateStatus("Rejected")}
>
  Reject
</button>

      <button
  className="rentals-close-btn"
  onClick={() => setSelectedListing(null)}
>
  Close
</button>
    </div>
      </div>
  </div>
)}
      <div className="panel table-panel">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Search listings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All statuses</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Item</th>
              <th>Owner</th>
              <th>Price</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredRows.length > 0 ? (
              filteredRows.map((row, index) => (
                <tr key={row[0]}>
                  {row.map((value, columnIndex) => (
                    <td key={columnIndex}>
                      {columnIndex === 4 ? (
                        <span className={`status ${value.toLowerCase()}`}>
                          {value}
                        </span>
                      ) : (
                        value
                      )}
                    </td>
                  ))}

                  <td>
                    <button
                    className="textbtn"
                    onClick={() => handleReview(row)}
                  >
                    Review
                  </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "25px" }}>
                  No listings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
