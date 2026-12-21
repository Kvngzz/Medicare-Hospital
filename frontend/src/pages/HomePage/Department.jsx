import './Department.css'
export function Department(){
    return(
        <>
             
            <div className="dept-container">
               
                <div><h1>DEPARTMENTS</h1></div>
                <div className="dept-cards">
                    <div className="dept-card">
                        <div className="dept-imgcard">
                        <img src="/images/pediatric.png" alt="pediatric"/></div>
                        <div className="dept-textcard">
                            <h3>Pediatric</h3>
                            <p>Caring for Little Ones, Building Brighter Futures</p>
                        
                        </div>
                    </div>
                    
                    <div className="dept-card">
                        <div className="dept-imgcard">
                        <img src="/images/surgery.png" alt="surgery"/></div>
                        <div className="dept-textcard">
                            <h3>Surgery</h3>
                            <p>Precision in Every Procedure, COmpassion in Every Recovery</p>
                        
                        </div>
                    </div>

                    <div className="dept-card">
                        <div className="dept-imgcard">
                        <img src="/images/ecg.png" alt="ecg"/></div>
                        <div className="dept-textcard">
                            <h3>ECG</h3>
                            <p>Detecting the Beat, Protecting the Life</p>
                        </div>
                    </div>

                    <div className="dept-card">
                        <div className="dept-imgcard">
                        <img src="/images/radiology.png" alt="radiology"/></div>
                        <div className="dept-textcard">
                            <h3>Radiology</h3>
                            <p>Recealing the Invisible, Bringing Hope to Life</p>
                        
                        </div>
                    </div>

                    <div className="dept-card">
                        <div className="dept-imgcard">
                        <img src="/images/lab.png" alt="Laboratory"/></div>
                        <div className="dept-textcard">
                            <h3>Laboratory</h3>
                            <p>Precision in Every Test, Confidence in Every Diagnosis</p>
                        
                        </div>                    
                    </div>

                    <div className="dept-card">
                        <div className="dept-imgcard">
                        <img src="/images/More.png" alt="pediatric"/></div>
                        <div className="dept-textcard">
                            <h3>Explore all</h3>
                            <p>Departments</p>
                        
                        </div>                    
                    </div>



                </div>
            </div>
        </>

    )
}