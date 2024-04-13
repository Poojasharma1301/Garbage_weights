import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import React, {useCallback} from 'react'
import { useRef } from 'react';
import {useDropzone} from 'react-dropzone'
import axios from 'axios'
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import html2pdf from 'html2pdf.js';
import 'jspdf-autotable';

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [weight, setWeight] = useState({})

  
  const onDrop = useCallback(acceptedFiles => {
    // Do something with the files
    console.log(acceptedFiles[0])
    const droppedFile = acceptedFiles[0];
    setFile(droppedFile);
  }, [])

  function onSubmitHandler(){
    const formData = new FormData();
    formData.append('file', file);
    axios.post('http://127.0.0.1:5000/upload', formData)
      .then(response => {
        console.log('File uploaded successfully:', response.data);
        setResult(response.data.image)
        setWeight(response.data.weights)
      })
      .catch(error => {
        console.error('Error uploading file:', error);
      });
  }

  const tableRef = useRef(null);
  const generatePDF = () => {
    const doc = new jsPDF();

    // Add content using jsPDF methods
    doc.text('Results', 10, 10);
    
    // Example table data
    const tableData = [
      ['Garbage Class', 'Weight'],
    ];

    Object.entries(weight).forEach(([key, value]) => {
      tableData.push([key,value])
    });

    // Add the table using the autoTable plugin
    doc.autoTable({
      head: tableData.slice(0, 1),
      body: tableData.slice(1),
    });

    // Save the PDF
    doc.save('table.pdf');
  };

  const {getRootProps, getInputProps, isDragActive} = useDropzone({onDrop})

  return (
    <>
      <div className="container">
      <div className="inputContainer">
        <h1>Input Image</h1>
        <div className="dropzone" {...getRootProps()}>
          <input {...getInputProps()} />
          {
            (() => {
              if (file) {
                return <p>File uploaded: {file.name}</p>;
              } else if (isDragActive) {
                return <p>Drop the files here ...</p>;
              } else {
                return <p>Drag 'n' drop some files here, or click to select files</p>;
              }
            })()
          }
        </div>
        <button onClick={()=>{onSubmitHandler()}} style={{border:"1px solid black", margin:"1%"}}>Submit</button>
      </div>
      <div className="outputContainer">
        <h1>Output Image</h1>
        {result && <img style={{maxHeight:"80%",maxWidth:"80%"}} src={`data:image/jpeg;base64,${result}`} alt="Uploaded" />}
        {Object.keys(weight).length > 0 && (
        <table ref={tableRef} id="export_table" className="striped-table">
          <thead>
            <tr>
              <th>Garbage Class</th>
              <th>Weight</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(weight).map((key, index) => {
              console.log(`Key: ${key}, Value: ${weight[key]}`);
              return (
                <tr key={key} className={index % 2 === 0 ? "even-row" : "odd-row"}>
                  <td>{key}</td>
                  <td>{weight[key]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
      )}
      {Object.keys(weight).length > 0 && <button onClick={generatePDF} style={{border:"1px solid black", margin:"1%"}}>Export</button>}

      </div>
    </div>
    </>
  )
}

export default App
