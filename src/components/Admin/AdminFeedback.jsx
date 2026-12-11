import { useEffect, useId, useState } from "react";
import { getApiBase, getAuthHeaders, handleUnauthorized } from '../../utils/api';
import "./AdminFeedback.css";

const API_URL = getApiBase();
const PRIORITY_LEVELS = [1, 2, 3, 4, 5];

function normalizePriority(value) {
    const priority = Number(value);

    return Number.isInteger(priority) && priority >= 1 && priority <= 5
        ? priority
        : 0;
}

function normalizeFeedback(item) {
    return {
        ...item,
        id: item.id ?? item._id,
        component:                                                                                                      
          typeof item.component === "string" ? item.component : "",                                                     
        feedback:                                                                                                       
          typeof item.feedback === "string" ? item.feedback : "",                                                       
        status:                                                                                                         
          typeof item.status === "string" ? item.status : "Unchecked",                                                  
        priority: normalizePriority(item.priority), 
        timestamp:                                                                                                      
          typeof item.timestamp === "string" ? item.timestamp : "",    
    };
}

function extractFeedback(payload) {
    if (Array.isArray(payload)) {
        return payload;
    }

    if (Array.isArray(payload?.feedback)) {
        return payload.feedback;
    }

    if (Array.isArray(payload?.feedbacks)) {
        return payload.feedbacks;
    }

    throw new Error("The feedback API returned an unexpected response.");
}

function FeedbackCard({ item, onUpdated }) {
    const subjectId = useId();
    const statusId = useId();
    const priorityLevelId = useId();
    const priorityHintId = useId();

    const [status, setStatus] = useState(item.status);
    const [priority, setPriority] = useState(item.priority);
    const [saveState, setSaveState] = useState({
        saving: false,
        error: "",
        success: "",
    });

    useEffect(() => {
        setStatus(item.status);
        setPriority(item.priority);
    }, [item.status, item.priority]);

    const isDirty =
        status !== item.status || priority !== item.priority;
    const submittedAt = item.timestamp;

    function clearMessages() {
        setSaveState((current) => ({
            ...current,
            error: "",
            success: "",
        }));
    }

    function handleStatusChange(event) {
        setStatus(event.target.value);
        clearMessages();
    }

    function handlePriorityLevelChange(event) {
        setPriority(normalizePriority(event.target.value));
        clearMessages();
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const cleanStatus = status.trim();

        if (!cleanStatus) {
            setSaveState({
                saving: false,
                error: "Status cannot be empty.",
                success: "",
            });
            return;
        }

        if (priority === 0) {                                                                                               
          setSaveState({                                                                                                    
            saving: false,                                                                                                  
            error: "Select a priority from 1 to 5.",                                                                        
            success: "",                                                                                                    
          });                                                                                                               
          return;                                                                                                           
        }                                                                                                                   

        setSaveState({
            saving: true,
            error: "",
            success: "",
        });

        try {
            const response = await fetch(
                `${API_URL}/feedback/${encodeURIComponent(item.id)}`,
                {
                    method: "PATCH",
                    //credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        ...getAuthHeaders(),
                        Accept: "application/json",
                    },
                    body: JSON.stringify({
                        status: cleanStatus,
                        priority,
                    }),
                }
            );
            if (response.status === 401) {
                handleUnauthorized(res);
                return;
            }
            if (!response.ok) {
                throw new Error(
                    `Feedback update failed with status ${response.status}`
                );
            }

            setStatus(cleanStatus);
            onUpdated(item.id, {
                status: cleanStatus,
                priority,
            });
            setSaveState({
                saving: false,
                error: "",
                success: "Changes saved.",
            });
        } catch {
            setSaveState({
                saving: false,
                error: "Changes could not be saved. Please try again.",
                success: "",
            });
        }
    }

    return (
        <article
            className="feedback-admin__card"
            aria-labelledby={subjectId}
            aria-busy={saveState.saving}
        >
            <div className="feedback-admin__card-header">                                                                       
              <h2 id={subjectId}>                                                                                               
                {item.component || "Unspecified component"}                                                                     
              </h2>                                                                                                             

              <div className="feedback-admin__meta">                                                                            
                <span>Status: {item.status}</span>                                                                              
                <span>Priority: {item.priority}</span>                                                                          

                {item.timestamp && (                                                                                            
                  <span>                                                                                                        
                    Timestamp:{" "}                                                                                             
                    <time dateTime={item.timestamp}>                                                                            
                      {item.timestamp}                                                                                          
                    </time>                                                                                                     
                  </span>                                                                                                       
                )}                                                                                                              
              </div>                                                                                                            
            </div>                                                                                                              
                                                                                                                    
            <p className="feedback-admin__message">                                                                             
              {item.feedback || "No feedback text provided."}                                                                   
            </p>   

            <form
                className="feedback-admin__form"
                onSubmit={handleSubmit}
            >
                <div className="feedback-admin__controls">
                    <div className="feedback-admin__field">
                        <label htmlFor={statusId}>Status</label>

                        <input
                            id={statusId}
                            type="text"
                            value={status}
                            onChange={handleStatusChange}
                            placeholder="For example: new, reviewing, resolved"
                            autoComplete="off"
                            maxLength={120}
                            disabled={saveState.saving}
                            required
                        />
                    </div>                                                                                                           
                    <fieldset                                                                                                           
                      className="feedback-admin__priority"                                                                              
                      disabled={saveState.saving}                                                                                       
                      aria-describedby={priorityHintId}                                                                                 
                    >                                                                                                                   
                      <legend>Priority</legend>                                                                                         

                      <div className="feedback-admin__priority-controls">                                                               
                        <label                                                                                                          
                          className="feedback-admin__priority-level"                                                                    
                          htmlFor={priorityLevelId}                                                                                     
                        >                                                                                                               
                          <span>Level</span>                                                                                            

                          <select                                                                                                       
                            id={priorityLevelId}                                                                                        
                            value={priority === 0 ? "" : priority}                                                                      
                            onChange={handlePriorityLevelChange}                                                                        
                            required                                                                                                    
                          >                                                                                                             
                            <option value="" disabled>                                                                                  
                              Select level                                                                                              
                            </option>                                                                                                   

                            {PRIORITY_LEVELS.map((level) => (                                                                           
                              <option key={level} value={level}>                                                                        
                                {level}                                                                                                 
                              </option>                                                                                                 
                            ))}                                                                                                         
                          </select>                                                                                                     
                        </label>                                                                                                        
                      </div>                                                                                                            

                      <p className="feedback-admin__hint" id={priorityHintId}>                                                          
                        {priority === 0                                                                                                 
                          ? "Select a priority from 1 to 5."                                                                            
                          : `Priority ${priority} of 5.`}                                                                               
                      </p>                                                                                                              
                    </fieldset>   
                </div>

                <div className="feedback-admin__actions">
                    <div className="feedback-admin__save-messages">
                        {saveState.error && (
                            <p
                                className="feedback-admin__save-message feedback-admin__save-message--error"
                                role="alert"
                            >
                                {saveState.error}
                            </p>
                        )}

                        {saveState.success && (
                            <p
                                className="feedback-admin__save-message feedback-admin__save-message--success"
                                role="status"
                            >
                                {saveState.success}
                            </p>
                        )}
                    </div>
                                                                                                                 
                    <button                                                                                                             
                      type="submit"                                                                                                     
                      className="feedback-admin__save"                                                                                  
                      disabled={                                                                                                        
                        saveState.saving || !isDirty || priority === 0                                                                  
                      }                                                                                                                 
                    >                                                                                                                   
                      {saveState.saving ? "Saving…" : "Save changes"}                                                                   
                    </button>  
                </div>
            </form>
        </article>
    );
}

export default function FeedbackAdmin() {
    const [items, setItems] = useState([]);
    const [reloadKey, setReloadKey] = useState(0);
    const [loadState, setLoadState] = useState({
        loading: true,
        error: "",
    });

    useEffect(() => {
        const controller = new AbortController();

        async function loadFeedback() {
            setLoadState({
                loading: true,
                error: "",
            });

            try {
                const response = await fetch(`${API_URL}/feedback`, {
                    //credentials: "include",
                    headers: {
                        ...getAuthHeaders(),
                        Accept: "application/json",
                    },
                    signal: controller.signal,
                });
                if (response.status === 401) {
                    handleUnauthorized(res);
                    return;
                }
                if (!response.ok) {
                    throw new Error(
                        `Feedback loading failed with status ${response.status}`
                    );
                }

                const payload = await response.json();
                const feedbackItems = extractFeedback(payload);

                setItems(feedbackItems.map(normalizeFeedback));
                setLoadState({
                    loading: false,
                    error: "",
                });
            } catch (error) {
                if (error.name === "AbortError") {
                    return;
                }

                setLoadState({
                    loading: false,
                    error:
                        "Feedback could not be loaded. Check the admin API and your permissions.",
                });
            }
        }

        loadFeedback();

        return () => {
            controller.abort();
        };
    }, [reloadKey]);

    function handleUpdated(id, changes) {
        setItems((currentItems) =>
            currentItems.map((item) =>
                item.id === id ? { ...item, ...changes } : item
            )
        );
    }

    return (
        <main className="feedback-admin">
            <div className="feedback-admin__container">
                <header className="feedback-admin__header">
                    <p className="feedback-admin__eyebrow">
                        Administration
                    </p>
                    <h1>Feedback</h1>
                    <p>
                        Review submissions and update their status and priority.
                    </p>
                </header>

                {loadState.loading && (
                    <div
                        className="feedback-admin__state"
                        role="status"
                    >
                        Loading feedback…
                    </div>
                )}

                {!loadState.loading && loadState.error && (
                    <div
                        className="feedback-admin__state feedback-admin__state--error"
                        role="alert"
                    >
                        <p>{loadState.error}</p>

                        <button
                            type="button"
                            className="feedback-admin__retry"
                            onClick={() =>
                                setReloadKey((current) => current + 1)
                            }
                        >
                            Try again
                        </button>
                    </div>
                )}

                {!loadState.loading &&
                    !loadState.error &&
                    items.length === 0 && (
                        <div className="feedback-admin__state">
                            No feedback has been submitted yet.
                        </div>
                    )}

                {!loadState.loading &&
                    !loadState.error &&
                    items.length > 0 && (
                        <div className="feedback-admin__list">
                            {items.map((item) => (
                                <FeedbackCard
                                    key={item.id}
                                    item={item}
                                    onUpdated={handleUpdated}
                                />
                            ))}
                        </div>
                    )}
            </div>
        </main>
    );
}
